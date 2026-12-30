import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { FILES } from "../fixtures";
import {
    closeReview,
    currentCardText,
    isoDate,
    openDeck,
    openSettingsTab,
    PLUGIN_ID,
    Rating,
    readDataJson,
    restartObsidian,
    reviewCards,
    showAnswerAndRate,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
} from "../helpers";

const DEFAULT_FOLDER = `.obsidian/plugins/${PLUGIN_ID}/history`;
const CUSTOM_FOLDER = "Spaced Repetition/history";

interface UsagePage {
    text: string;
    // The row of today in the table of the last days, by column
    today: Record<string, string>;
    charts: number;
}

async function historyFiles(folder: string): Promise<string[]> {
    return browser.execute(async (path) => {
        const adapter = (window as any).app.vault.adapter;
        return (await adapter.exists(path)) ? (await adapter.list(path)).files : [];
    }, folder);
}

// The recorded events from all files in the folder, in the order they happened
async function readEvents(folder: string): Promise<any[]> {
    const events: any[] = [];
    for (const file of await historyFiles(folder)) {
        const lines = (await obsidianPage.read(file)).split("\n").filter((line) => line !== "");
        events.push(...lines.map((line) => JSON.parse(line)));
    }
    return events.sort((a, b) => a.ts - b.ts);
}

const answersIn = (events: any[]) =>
    events.filter((e) => e.type === "card_reviewed").map((e) => e.response);

async function readUsagePage(): Promise<UsagePage> {
    return browser.execute(() => {
        const page: HTMLElement | null = (
            window as any
        ).app.setting.activeTab.containerEl.querySelector(".sr-usage-history-page");
        const texts = (selector: string) =>
            [...(page?.querySelectorAll(selector) ?? [])].map((e) => e.textContent ?? "");
        const cells = texts(".sr-usage-table tbody tr:first-child td");
        return {
            text: page?.textContent ?? "",
            today: Object.fromEntries(
                texts(".sr-usage-table th").map((column, i) => [column, cells[i]]),
            ),
            charts: page?.querySelectorAll("canvas").length ?? 0,
        };
    });
}

// Opens the page like a user, and waits until it shows the text
async function openUsagePage(waitFor: string): Promise<UsagePage> {
    await openSettingsTab();
    await browser.execute(() => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const row = [...root.querySelectorAll(".sr-settings-page-title-setting")].find((e) =>
            e.textContent?.includes("Usage history"),
        );
        if (!row) throw new Error("no usage history in the settings");
        row.querySelector("button")?.click();
    });
    return waitForUsagePage(waitFor);
}

async function waitForUsagePage(waitFor: string): Promise<UsagePage> {
    let page = await readUsagePage();
    await browser.waitUntil(async () => (page = await readUsagePage()).text.includes(waitFor), {
        timeoutMsg: `the usage history page never showed "${waitFor}"`,
    });
    return page;
}

// Types into the "History folder" field and leaves it. Returns what the field shows then.
async function enterFolder(folder: string): Promise<string> {
    return browser.execute((value) => {
        const input: HTMLInputElement = (
            window as any
        ).app.setting.activeTab.containerEl.querySelector(
            ".sr-usage-history-page input[type=text]",
        );
        input.value = value;
        input.dispatchEvent(new Event("change"));
        return input.value;
    }, folder);
}

async function waitForNotice(text: string): Promise<void> {
    await browser.waitUntil(
        async () =>
            browser.execute(
                (expected) =>
                    [document, (window as any).activeDocument as Document].some((doc) =>
                        [...doc.querySelectorAll(".notice")].some((n) =>
                            n.textContent?.includes(expected),
                        ),
                    ),
                text,
            ),
        { timeoutMsg: `no notice "${text}"` },
    );
}

async function startReview(): Promise<void> {
    await browser.execute(() => (window as any).app.setting.close());
    await startFlashcardReview();
    await openDeck("vocabulary");
}

async function answer(rating: Rating): Promise<void> {
    const card = await currentCardText();
    await showAnswerAndRate(rating);
    await waitForNextCard(card);
}

describe("Usage history", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("starts empty", async function () {
        const page = await openUsagePage("No usage history yet");
        expect(page.text).toContain(`Stored as JSON lines in ${DEFAULT_FOLDER}.`);
        expect(page.charts).toBe(0);
        expect(await historyFiles(DEFAULT_FOLDER)).toEqual([]);
    });

    it("records a review session in a file", async function () {
        await startReview();
        await answer("good");
        const second = await currentCardText();
        await answer("again");
        await browser.keys(["Control", "z"]);
        await browser.waitUntil(async () => (await currentCardText()) === second, {
            timeoutMsg: "the undone card was not shown again",
        });
        await waitForNextCard();
        await answer("hard");
        await closeReview();
        await browser.waitUntil(
            async () => (await readEvents(DEFAULT_FOLDER)).pop()?.type === "session_ended",
            { timeoutMsg: "the end of the session was not recorded" },
        );

        expect(await historyFiles(DEFAULT_FOLDER)).toHaveLength(1);
        const events = await readEvents(DEFAULT_FOLDER);
        expect(events[0].type).toBe("session_started");
        expect(new Set(events.map((e) => e.sessionId)).size).toBe(1);

        const reviews = events.filter((e) => e.type === "card_reviewed");
        expect(reviews.map((e) => e.response)).toEqual(["good", "again", "hard"]);
        const undone = events.filter((e) => e.type === "action_undone");
        expect(undone.map((e) => e.undoneEventId)).toEqual([reviews[1].id]);
        // The events belong to the cards by the ids in the note
        const note = await obsidianPage.read(FILES.vocabulary);
        expect(reviews[2].cardId).toBe(reviews[1].cardId);
        for (const { cardId, notePath } of reviews) {
            expect(notePath).toBe(FILES.vocabulary);
            expect(note).toContain(`,id=${cardId}-->`);
        }
    });

    it("shows the session on the page", async function () {
        const page = await openUsagePage("Last 14 days");
        expect(page.today).toMatchObject({
            Day: "Today",
            Reviews: "2",
            "New cards": "2",
            Again: "0",
            Hard: "1",
            "Cards seen": "3",
            Skip: "0",
            Suspended: "0",
            Undone: "1",
        });
        expect(page.text).toContain("2 review(s) in this period.");
        expect(page.charts).toBe(4);
        const { length } = await readEvents(DEFAULT_FOLDER);
        expect(page.text).toContain(`${length} recorded events, stored in ${DEFAULT_FOLDER}.`);
    });

    it("rejects a folder outside of the vault", async function () {
        expect(await enterFolder("../history")).toBe("");
        await waitForNotice("Invalid history folder");
        expect(await historyFiles(DEFAULT_FOLDER)).toHaveLength(1);
        expect((await readUsagePage()).text).toContain(`stored in ${DEFAULT_FOLDER}.`);
    });

    it("moves the history to another folder and continues there", async function () {
        const before = await readEvents(DEFAULT_FOLDER);
        await enterFolder(`/${CUSTOM_FOLDER}/`);
        await waitForNotice(`now stored in ${CUSTOM_FOLDER} (1 file(s) moved)`);
        const page = await waitForUsagePage(`recorded events, stored in ${CUSTOM_FOLDER}.`);
        expect(page.today.Reviews).toBe("2");
        expect(page.charts).toBe(4);
        expect(await historyFiles(DEFAULT_FOLDER)).toEqual([]);
        expect(await readEvents(CUSTOM_FOLDER)).toEqual(before);

        // This starts with an empty local storage, like another device. So the events go to a second file.
        await restartObsidian();
        expect((await readDataJson()).settings.usageHistoryFolder).toBe(CUSTOM_FOLDER);
        await startReview();
        await answer("easy");
        await closeReview();
        expect(answersIn(await readEvents(CUSTOM_FOLDER))).toEqual([...answersIn(before), "easy"]);
        expect(await historyFiles(CUSTOM_FOLDER)).toHaveLength(2);
        expect(await historyFiles(DEFAULT_FOLDER)).toEqual([]);
        expect((await openUsagePage("Last 14 days")).today.Reviews).toBe("3");
    });

    it("reports damaged lines, and still counts the others", async function () {
        const [event] = (await readEvents(CUSTOM_FOLDER)).filter((e) => e.type === "card_reviewed");
        const line = JSON.stringify({ ...event, id: "other", device: "other", sessionId: "other" });
        const file = `${CUSTOM_FOLDER}/events-2026-01-other.jsonl`;
        await obsidianPage.write(file, `${line}\n${line.slice(0, 50)}\n`);

        const page = await openUsagePage("Last 14 days");
        expect(page.today.Reviews).toBe("4");
        expect(page.text).toContain(`${file}:2`);
        await browser.execute((path) => (window as any).app.vault.adapter.remove(path), file);
    });

    it("saves answers that are faster than the disk", async function () {
        await browser.execute(() => (window as any).app.setting.close());
        await startFlashcardReview();
        await browser.execute(() => {
            const vault = (window as any).app.vault;
            for (const method of ["read", "modify"]) {
                const original = vault[method].bind(vault);
                vault[method] = async (...args: unknown[]) => {
                    await new Promise((resolve) => setTimeout(resolve, 80));
                    return original(...args);
                };
            }
        });
        // 3 due cards and a new one
        await openDeck("africa");
        await reviewCards(4, "good");
        const africa = async () =>
            (await readEvents(CUSTOM_FOLDER)).filter(
                (e) => e.type === "card_reviewed" && e.notePath === FILES.africa,
            );
        await browser.waitUntil(async () => (await africa()).length === 4, {
            timeoutMsg: "not every answer was recorded",
        });
        await browser.execute(() => {
            const vault = (window as any).app.vault;
            // The original methods are on the prototype
            for (const method of ["read", "modify"]) delete vault[method];
        });

        const note = await obsidianPage.read(FILES.africa);
        for (const { cardId } of await africa()) {
            const due = note.match(new RegExp(`<!--SR:!([0-9-]+),\\d+,\\d+,id=${cardId}-->`))?.[1];
            expect(due ?? "not saved").toMatch(/^\d/);
            expect(due! > isoDate(0)).toBe(true);
        }
        await closeReview();
    });

    it("records nothing while recording is off", async function () {
        const before = await readEvents(CUSTOM_FOLDER);
        await openUsagePage("Last 14 days");
        await browser.execute(() => {
            (window as any).app.setting.activeTab.containerEl
                .querySelector(".sr-usage-history-page .checkbox-container")
                .click();
        });
        await browser.waitUntil(
            async () => (await readDataJson()).settings.recordUsageHistory === false,
            { timeoutMsg: "the setting was not written to data.json" },
        );

        await browser.execute(() => (window as any).app.setting.close());
        await startFlashcardReview();
        await openDeck("verbs");
        await answer("good");
        await closeReview();
        expect(await readEvents(CUSTOM_FOLDER)).toEqual(before);
    });
});

// @e2e smoke
import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../capture";
import { DECKS, FILES } from "../fixtures";
import {
    clickCardMenuItem,
    clickVisible,
    closeReview,
    currentCardText,
    isMobileRun,
    isoDate,
    openDeck,
    PLUGIN_ID,
    rate,
    readDeckTree,
    restartObsidian,
    reviewCards,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
    withoutCardIds,
    writeNote,
} from "../helpers";

function comment(note: string, cardText: string): { due: string; interval: number; ease: number } {
    const escaped = cardText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = note.match(
        new RegExp(`${escaped}\\n<!--SR:!(\\d{4}-\\d{2}-\\d{2}),(\\d+),(\\d+)`),
    );
    if (!match) throw new Error(`no scheduling comment after "${cardText}"`);
    return { due: match[1], interval: Number(match[2]), ease: Number(match[3]) };
}

// The options the session tests change, so each restart begins from the defaults.
const DEFAULTS = {
    flashcardCardOrder: "DueFirstSequential",
    burySiblingCards: false,
    reviewButtonDelay: 0,
    useCustomHotkeys: false,
    initiallyExpandAllSubdecksInTree: true,
};

async function useSettings(overrides: Record<string, unknown> = {}): Promise<void> {
    await closeReview();
    await restartObsidian({ ...DEFAULTS, ...overrides });
}

const answerShowing = () =>
    browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".sr-response-button")].some(
            (e) => e.offsetParent !== null,
        ),
    );

const treeShowing = async () => "All Decks" in (await readDeckTree());

const rowVisible = (deck: string) =>
    browser.execute((name) => {
        const row = [...document.querySelectorAll<HTMLElement>(".sr-tree-row")].find((r) => {
            const self = r.querySelector(":scope > .tree-item-self");
            const counts = [...(self?.querySelectorAll(".sr-tree-stats-count") ?? [])];
            const text = (self?.textContent ?? "").trim();
            const tail = counts.map((c) => c.textContent).join("");
            return text.slice(0, text.length - tail.length).trim() === name;
        });
        return !!row && row.offsetParent !== null;
    }, deck);

const toggleRow = (deck: string) =>
    browser.execute((name) => {
        const row = [...document.querySelectorAll<HTMLElement>(".sr-tree-row")].find((r) => {
            const self = r.querySelector(":scope > .tree-item-self");
            const counts = [...(self?.querySelectorAll(".sr-tree-stats-count") ?? [])];
            const text = (self?.textContent ?? "").trim();
            const tail = counts.map((c) => c.textContent).join("");
            return text.slice(0, text.length - tail.length).trim() === name;
        });
        row?.querySelector<HTMLElement>(":scope > .tree-item-self > .collapse-icon")?.click();
    }, deck);

describe("Flashcard review", function () {
    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
    });

    it("runs with the layout of the platform it was started for", async function () {
        const wantMobile = !!browser.requestedCapabilities["wdio:obsidianOptions"]?.emulateMobile;
        const [isMobile, bodyClass] = await browser.execute(() => [
            (window as any).app.isMobile,
            document.body.classList.contains("is-mobile"),
        ]);
        expect(isMobile).toBe(wantMobile);
        expect(bodyClass).toBe(wantMobile);
    });

    it("adjusts the mobile navbar only while the review tab is open", async function () {
        const state = await browser.execute(() => {
            const navbar = document.querySelector<HTMLElement>(".mobile-navbar");
            return {
                tabOpen: !!document.querySelector(".sr-tab-view"),
                marked: document.body.classList.contains("sr-tab-view-open"),
                mobile: document.body.classList.contains("is-mobile"),
                position: navbar ? getComputedStyle(navbar).position : null,
            };
        });
        expect(state.marked).toBe(state.tabOpen);
        if (state.tabOpen && state.mobile && state.position !== null) {
            expect(state.position).toBe("relative");
        }
    });

    it("reschedules due cards and schedules new ones when they are rated Good", async function () {
        await openDeck("africa");
        // 3 due and 1 new, and the later card is not shown.
        await capture("review/question", { selector: ".sr-view" });
        const first = await currentCardText();
        await showAnswer();
        await capture("review/answer", { selector: ".sr-view" });
        await rate("good");
        const fronts = [first, ...(await reviewCards(3, "good"))];
        expect(fronts.join(" ")).not.toContain("Algeria");

        await browser.waitUntil(
            async () => (await obsidianPage.read(FILES.africa)).includes("Kigali\n<!--SR:"),
            { timeoutMsg: "the new card was not scheduled" },
        );

        const note = await obsidianPage.read(FILES.africa);
        const kenya = comment(note, "What is the capital of Kenya::Nairobi");
        expect(kenya.due > isoDate(0)).toBe(true);
        expect(kenya.interval).toBeGreaterThan(4);
        expect(comment(note, "What is the capital of Ghana::Accra").due > isoDate(0)).toBe(true);
        // The card that was not due is unchanged.
        expect(comment(note, "Which country in Africa has the largest area::Algeria")).toEqual({
            due: isoDate(12),
            interval: 30,
            ease: 270,
        });
    });

    it("lowers the ease of a due card that is rated Again", async function () {
        await closeReview();
        await startFlashcardReview();
        await openDeck("cells");
        // Due cards come first.
        const [front] = await reviewCards(1, "again");
        expect(front).toContain("assemble proteins");

        await browser.waitUntil(
            async () => {
                const note = await obsidianPage.read(FILES.cells);
                return (
                    comment(note, "==Ribosomes== assemble proteins from amino acids.").ease < 250
                );
            },
            { timeoutMsg: "rating Again did not lower the ease" },
        );
    });

    it("suspends a card from the card menu", async function () {
        await closeReview();
        await startFlashcardReview();
        await openDeck("genetics");
        // The card text starts with the breadcrumb and the question is its last line.
        const question = (await currentCardText()).trim().split("\n").pop() ?? "";
        expect(question).not.toBe("");
        await clickCardMenuItem("Suspend card");

        await browser.waitUntil(
            async () => (await obsidianPage.read(FILES.genetics)).includes("suspended"),
            { timeoutMsg: "the card was not marked suspended" },
        );
        // The marker sits right after the card that was showing, and only there.
        const lines = (await obsidianPage.read(FILES.genetics)).split("\n");
        const at = lines.findIndex((line) => line.startsWith(question));
        expect(lines[at + 1]).toMatch(/^<!--SR:!\S+,\d+,\d+,id=[0-9a-z]+,suspended-->$/);
        expect(lines.filter((line) => line.includes("suspended"))).toHaveLength(1);
    });

    it("leaves the schedule alone in cram mode", async function () {
        const before = withoutCardIds(await obsidianPage.read(FILES.verbs));
        await closeReview();
        await startFlashcardReview("cram");
        await openDeck("verbs");
        await reviewCards(2, "easy");

        // A normal review syncs, so anything cram wrote would show by now.
        await closeReview();
        await startFlashcardReview();
        await browser.waitUntil(async () => "verbs" in (await readDeckTree()));
        expect(withoutCardIds(await obsidianPage.read(FILES.verbs))).toBe(before);
        expect((await readDeckTree())["verbs"]).toEqual(DECKS.verbs);
    });

    it("closes the review with Escape on desktop", async function () {
        if (isMobileRun()) return this.skip();
        await closeReview();
        await startFlashcardReview();
        await browser.keys("Escape");
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () =>
                        ![...document.querySelectorAll<HTMLElement>(".sr-view")].some(
                            (e) => e.offsetParent !== null,
                        ),
                ),
            { timeoutMsg: "Escape did not close the review" },
        );
    });

    it("keeps the new schedules after Obsidian restarts", async function () {
        await restartObsidian();
        await startFlashcardReview();
        await browser.waitUntil(async () => "africa" in (await readDeckTree()), {
            timeoutMsg: "deck tree never showed after the restart",
        });

        const tree = await readDeckTree();
        // All five Africa cards were rated or are scheduled later.
        expect(tree["africa"]).toEqual({ due: 0, new: 0, later: 5, total: 5 });
        // One Genetics card is suspended and the cram review changed nothing.
        expect(tree["genetics"]).toEqual({ due: 0, new: 2, later: 0, total: 2 });
        expect(tree["verbs"]).toEqual(DECKS.verbs);
    });

    describe("session options", function () {
        before(async function () {
            // Each test rates its own deck, so the notes are separate.
            await writeNote(
                "Options/Due first.md",
                "#flashcards/due-first\n\nFirst new::1\n\nSecond due::2\n<!--SR:!2020-01-01,3,250-->\n\nThird new::3\n",
            );
            await writeNote(
                "Options/New first.md",
                "#flashcards/new-first\n\nFirst new::1\n\nSecond due::2\n<!--SR:!2020-01-01,3,250-->\n\nThird new::3\n",
            );
            await writeNote(
                "Options/Siblings off.md",
                "#flashcards/siblings-off\n\nReversed A:::Reversed B\n\nOther::x\n",
            );
            await writeNote(
                "Options/Siblings on.md",
                "#flashcards/siblings-on\n\nReversed A:::Reversed B\n\nOther::x\n",
            );
            await writeNote("Options/Delay.md", "#flashcards/delay\n\nOne::1\n\nTwo::2\n");
            await writeNote(
                "Options/Keys.md",
                "#flashcards/keys\n\nOne::1\n\nTwo::2\n\nThree::3\n\nFour::4\n\nFive::5\n",
            );
            await writeNote("Options/Commands.md", "#flashcards/commands\n\nOne::1\n\nTwo::2\n");
        });

        it("reviews due cards before new ones, each in note order", async function () {
            await useSettings({ flashcardCardOrder: "DueFirstSequential" });
            await startFlashcardReview();
            await openDeck("due-first");
            const fronts = await reviewCards(3, "good");
            expect(fronts[0]).toContain("Second due");
            expect(fronts[1]).toContain("First new");
            expect(fronts[2]).toContain("Third new");

            // With nothing left the review goes back to the deck tree.
            await browser.waitUntil(treeShowing, { timeoutMsg: "the deck tree did not come back" });
            const tree = await readDeckTree();
            expect(tree["due-first"]).toEqual({ due: 0, new: 0, later: 3, total: 3 });
        });

        it("reviews new cards before due ones when new first is chosen", async function () {
            await useSettings({ flashcardCardOrder: "NewFirstSequential" });
            await startFlashcardReview();
            await openDeck("new-first");
            const fronts = await reviewCards(3, "good");
            expect(fronts[0]).toContain("First new");
            expect(fronts[1]).toContain("Third new");
            expect(fronts[2]).toContain("Second due");
        });

        it("shows both sides of a reversed card in one session by default", async function () {
            await useSettings({ burySiblingCards: false });
            await startFlashcardReview();
            await openDeck("siblings-off");
            const fronts = (await reviewCards(3, "good")).join("\n");
            expect(fronts).toContain("Reversed A");
            expect(fronts).toContain("Reversed B");
            expect(fronts).toContain("Other");
        });

        it("holds back the other side of a reversed card when siblings are buried", async function () {
            await useSettings({ burySiblingCards: true });
            await startFlashcardReview();
            await openDeck("siblings-on");
            const fronts = (await reviewCards(2, "good")).join("\n");
            expect(fronts).toContain("Other");
            expect(fronts.includes("Reversed A") && fronts.includes("Reversed B")).toBe(false);
            await browser.waitUntil(treeShowing, {
                timeoutMsg: "the review did not end after two cards",
            });
        });

        it("ignores a button pressed before the review button delay has passed", async function () {
            await useSettings({ reviewButtonDelay: 3000 });
            await startFlashcardReview();
            await openDeck("delay");
            const first = await currentCardText();
            await showAnswer();
            await rate("good");
            await browser.pause(500);
            expect(await answerShowing()).toBe(true);

            await browser.pause(3000);
            await rate("good");
            await waitForNextCard(first);
            expect(await currentCardText()).not.toBe(first);
        });

        it("answers and rates from the keyboard on desktop", async function () {
            if (isMobileRun()) return this.skip();
            await useSettings();
            await startFlashcardReview();
            await openDeck("keys");
            const pressSpaceForAnswer = async () => {
                await browser.keys("Space");
                await browser.waitUntil(answerShowing, {
                    timeoutMsg: "Space did not show the answer",
                });
            };
            const saved = async (card: string) => {
                const { interval, ease } = comment(
                    withoutCardIds(await obsidianPage.read("Options/Keys.md")),
                    card,
                );
                return [interval, ease];
            };

            // Reset moves the new card to the end. The other number keys are the ones of Anki.
            for (const key of ["0", "Space", "2", "3", "4"]) {
                const card = await currentCardText();
                await pressSpaceForAnswer();
                await browser.keys(key);
                await waitForNextCard(card);
            }
            expect(await currentCardText()).toContain("One");
            await pressSpaceForAnswer();
            // The buttons show their keys.
            const shownKeys = await browser.execute(() =>
                ["again", "hard", "good", "easy"].map((rating) => {
                    const button = document.querySelector(`.sr-${rating}-button`);
                    if (!button) throw new Error(`no ${rating} button`);
                    return getComputedStyle(button, "::after").content;
                }),
            );
            expect(shownKeys).toEqual(['"1"', '"2"', '"3"', '"4"']);
            await browser.keys("1");
            await browser.waitUntil(treeShowing, { timeoutMsg: "the last card was not rated" });

            expect(await saved("One::1")).toEqual([0, 230]);
            expect(await saved("Two::2")).toEqual([3, 250]);
            expect(await saved("Three::3")).toEqual([1, 230]);
            expect(await saved("Four::4")).toEqual([3, 250]);
            expect(await saved("Five::5")).toEqual([4, 270]);
        });

        it("leaves the keys alone and adds commands when custom hotkeys are on", async function () {
            if (isMobileRun()) return this.skip();
            await useSettings({ useCustomHotkeys: true });
            await startFlashcardReview();
            await openDeck("commands");
            const first = await currentCardText();

            await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-card-review-show-answer`);
            await browser.waitUntil(answerShowing, {
                timeoutMsg: "the show answer command did nothing",
            });
            // The number keys rate only without custom hotkeys.
            await browser.keys("3");
            await browser.pause(500);
            expect(await answerShowing()).toBe(true);

            await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-card-review-good`);
            await waitForNextCard(first);
        });

        it("collapses subdecks until opened when they are not expanded at the start", async function () {
            await useSettings({ initiallyExpandAllSubdecksInTree: false });
            await startFlashcardReview();
            await browser.waitUntil(async () => "flashcards" in (await readDeckTree()));
            expect(await rowVisible("flashcards")).toBe(true);
            expect(await rowVisible("french")).toBe(false);

            await toggleRow("flashcards");
            await browser.waitUntil(() => rowVisible("french"), {
                timeoutMsg: "the flashcards deck did not open",
            });
            expect(await rowVisible("verbs")).toBe(false);
            await toggleRow("french");
            await browser.waitUntil(() => rowVisible("verbs"), {
                timeoutMsg: "the french deck did not open",
            });
        });

        it("opens the deck tree from the ribbon icon on desktop", async function () {
            if (isMobileRun()) return this.skip();
            await useSettings();
            await browser.waitUntil(
                async () =>
                    browser.execute(
                        () =>
                            !![...document.querySelectorAll(".side-dock-ribbon-action")].find(
                                (e) => e.getAttribute("aria-label") === "Review flashcards",
                            ),
                    ),
                { timeoutMsg: "the ribbon has no review icon" },
            );
            await browser.execute(() =>
                [...document.querySelectorAll<HTMLElement>(".side-dock-ribbon-action")]
                    .find((e) => e.getAttribute("aria-label") === "Review flashcards")
                    ?.click(),
            );
            await browser.waitUntil(treeShowing, {
                timeoutMsg: "the ribbon did not open the review",
            });
            await clickVisible(".sr-modal-close-button");
        });
    });
});

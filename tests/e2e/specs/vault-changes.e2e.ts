import { $, browser, expect } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";
import { obsidianPage } from "wdio-obsidian-service";

import { ALL_DECKS, DECKS, FILES, NOTES } from "../fixtures";
import {
    closeReview,
    type DeckCounts,
    PLUGIN_ID,
    readDeckTree,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

const ASIA = "Flashcards/Geography/Asia.md";
const header = "#flashcards/geography/asia\n\n";

// Closes the review and opens it again, which syncs the vault.
async function reopenReview(): Promise<Record<string, DeckCounts>> {
    await closeReview();
    await startFlashcardReview();
    await browser.waitUntil(async () => "All Decks" in (await readDeckTree()));
    return readDeckTree();
}

async function waitForTree(deck: string, total: number): Promise<Record<string, DeckCounts>> {
    let tree: Record<string, DeckCounts> = {};
    await browser.waitUntil(
        async () => ((tree = await reopenReview())[deck]?.total ?? 0) === total,
        {
            timeoutMsg: `deck ${deck} never reached ${total} card(s)`,
        },
    );
    return tree;
}

describe("Vault changes while Obsidian is running", function () {
    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
        await browser.waitUntil(async () => "All Decks" in (await readDeckTree()));
    });

    it("picks up a new note with cards", async function () {
        await obsidianPage.write(
            ASIA,
            `${header}Capital of Japan::Tokyo\n\nCapital of India::New Delhi\n`,
        );
        const tree = await waitForTree("asia", 2);
        expect(tree["asia"]).toEqual({ due: 0, new: 2, later: 0, total: 2 });
        expect(tree["All Decks"].total).toBe(ALL_DECKS.total + 2);
    });

    it("picks up an edit made in Obsidian", async function () {
        await obsidianPage.write(
            ASIA,
            `${header}Capital of Japan::Tokyo\n\nCapital of India::New Delhi\n\nCapital of Nepal::Kathmandu\n`,
        );
        expect((await waitForTree("asia", 3))["asia"].new).toBe(3);
    });

    it("picks up an edit made to the file on disk", async function () {
        fs.appendFileSync(
            path.join(obsidianPage.getVaultPath(), ASIA),
            "\nCapital of Bhutan::Thimphu\n",
        );
        expect((await waitForTree("asia", 4))["asia"].new).toBe(4);
    });

    it("loads all cards even if one note can't be tidied up", async function () {
        const total = (await readDeckTree())["All Decks"].total;
        const odd = "Flashcards/Odd.md";
        // One schedule too many, on a card that can't be saved because of the HTML comment
        const schedules = "<!--SR:!2026-01-01,4,250!2026-01-01,4,250-->";
        await obsidianPage.write(
            odd,
            `#flashcards/odd\n\nQuestion\n?\nAnswer\n<!-- to do -->\nmore\n${schedules}\n`,
        );
        expect((await waitForTree("odd", 1))["All Decks"].total).toBe(total + 1);

        await browser.execute(async (file) => {
            const app = (window as any).app;
            await app.vault.delete(app.vault.getAbstractFileByPath(file));
        }, odd);
        await browser.waitUntil(async () => !("odd" in (await reopenReview())));
    });

    it("keeps the schedule and the queue entry when a note is renamed", async function () {
        await browser.execute(
            async (from, to) => {
                const app = (window as any).app;
                await app.vault.rename(app.vault.getAbstractFileByPath(from), to);
            },
            FILES.africa,
            "Flashcards/Geography/African Capitals.md",
        );
        await browser.execute(
            async (from, to) => {
                const app = (window as any).app;
                await app.vault.rename(app.vault.getAbstractFileByPath(from), to);
            },
            NOTES.dueToday.path,
            "Reading/Sourdough Starter.md",
        );

        const tree = await reopenReview();
        expect(tree["africa"]).toEqual(DECKS.africa);

        await closeReview();
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();
        await browser.waitUntil(
            async () =>
                browser.execute(() => {
                    const entry = [
                        ...document.querySelectorAll(".sr-note-review-page .nav-file"),
                    ].find((f) => f.textContent?.includes("Sourdough Starter"));
                    return !!entry
                        ?.closest(".sr-folder--schedule")
                        ?.textContent?.startsWith("Today");
                }),
            { timeoutMsg: "the renamed note is not listed under Today" },
        );
    });

    it("drops the cards of a deleted note", async function () {
        await browser.execute(async (file) => {
            const app = (window as any).app;
            await app.vault.delete(app.vault.getAbstractFileByPath(file));
        }, ASIA);

        await browser.waitUntil(async () => !("asia" in (await reopenReview())), {
            timeoutMsg: "the deleted note's deck is still listed",
        });
        expect((await readDeckTree())["All Decks"].total).toBe(ALL_DECKS.total);
    });
});

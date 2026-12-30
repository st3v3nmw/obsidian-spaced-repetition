import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../capture";
import { DECKS, FILES } from "../fixtures";
import {
    clickCardMenuItem,
    clickVisible,
    closeReview,
    confirmModal,
    currentCardText,
    isoDate,
    openDeck,
    PLUGIN_ID,
    restartObsidian,
    reviewTree,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
    withoutCardIds,
} from "../helpers";

async function openCard(deck: string): Promise<string> {
    await closeReview();
    await startFlashcardReview();
    await openDeck(deck);
    // The card text starts with the breadcrumb and the question is its last line.
    return (await currentCardText()).trim().split("\n").pop() ?? "";
}

// The lines of the note from the card's question on.
async function linesFrom(file: string, question: string): Promise<string[]> {
    const lines = withoutCardIds(await obsidianPage.read(file)).split("\n");
    return lines.slice(lines.findIndex((line) => line.startsWith(question)));
}

const SCHEDULE = /^<!--SR:!\S+,\d+,\d+(,suspended)?-->$/;

describe("Card actions", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("skips a card without scheduling it", async function () {
        const before = withoutCardIds(await obsidianPage.read(FILES.verbs));
        const first = await openCard("verbs");
        await clickCardMenuItem("Skip");
        await waitForNextCard(first);
        expect(withoutCardIds(await obsidianPage.read(FILES.verbs))).toBe(before);
        expect((await reviewTree())["verbs"]).toEqual(DECKS.verbs);
    });

    it("resets the progress of a card once confirmed", async function () {
        const question = await openCard("africa");
        const before = (await linesFrom(FILES.africa, question))[1];
        expect(before).toMatch(SCHEDULE);
        await showAnswer();

        await clickCardMenuItem("Reset card's progress");
        await clickVisible(".sr-confirmation-modal-button-container button:not(.mod-warning)");
        expect((await linesFrom(FILES.africa, question))[1]).toBe(before);

        await clickCardMenuItem("Reset card's progress");
        await confirmModal();
        await browser.waitUntil(
            async () => (await linesFrom(FILES.africa, question))[1] !== before,
            { timeoutMsg: "the card kept its schedule" },
        );
        // Like Again: due today, a day apart, at the default ease.
        expect((await linesFrom(FILES.africa, question))[1]).toBe(`<!--SR:!${isoDate()},1,250-->`);
    });

    it("unsuspends the cards of the open note", async function () {
        await closeReview();
        await browser.execute(async (path) => {
            const app = (window as any).app;
            await app.workspace.getLeaf("tab").openFile(app.vault.getAbstractFileByPath(path));
        }, FILES.cells);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-unsuspend-flashcards-in-note`);

        await browser.waitUntil(
            async () => !(await obsidianPage.read(FILES.cells)).includes("suspended"),
            { timeoutMsg: "the card stayed suspended" },
        );
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll(".notice")].some(
                        (n) => n.textContent === "Unsuspended 1 card(s).",
                    ),
                ),
            { timeoutMsg: "no notice about the unsuspended card" },
        );
        expect((await reviewTree())["cells"]).toEqual({ due: 1, new: 2, later: 2, total: 5 });

        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-unsuspend-flashcards-in-note`);
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll(".notice")].some(
                        (n) => n.textContent === "No suspended cards in this note.",
                    ),
                ),
            { timeoutMsg: "no notice that there is nothing to unsuspend" },
        );
    });

    it("goes on with the review after an edit was cancelled", async function () {
        await openCard("verbs");
        await showAnswer();
        const card = await currentCardText();
        await clickCardMenuItem("Edit Card");
        await clickVisible(".sr-edit-modal .sr-cancel-button");
        await browser.waitUntil(
            async () => browser.execute(() => document.querySelector(".sr-edit-modal") === null),
            { timeoutMsg: "the edit window never closed" },
        );
        expect(await currentCardText()).toBe(card);
        await clickVisible(".sr-good-button");
        await waitForNextCard(card);
    });

    it("tells when an answer can't be saved, and keeps the card", async function () {
        const question = await openCard("verbs");
        const note = await obsidianPage.read(FILES.verbs);
        await obsidianPage.write(FILES.verbs, note.replace(question, `${question} (fixed)`));
        await showAnswer();
        const card = await currentCardText();
        await clickVisible(".sr-good-button");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll(".notice")].some((n) =>
                        n.textContent?.startsWith("Could not save: The text of a card in"),
                    ),
                ),
            { timeoutMsg: "no notice that the answer was not saved" },
        );
        expect(await currentCardText()).toBe(card);

        // Reopening the review loads the changed card
        await openCard("verbs");
        const changed = await obsidianPage.read(FILES.verbs);
        await showAnswer();
        await clickVisible(".sr-good-button");
        await browser.waitUntil(async () => (await obsidianPage.read(FILES.verbs)) !== changed, {
            timeoutMsg: "the answer was not saved after reopening the review",
        });
    });

    it("edits the text of a card", async function () {
        const question = await openCard("genetics");
        await clickCardMenuItem("Edit Card");
        await capture("review/edit-modal", { selector: ".sr-edit-modal" });
        await browser.execute((text) => {
            const area = document.querySelector<HTMLTextAreaElement>(".sr-edit-modal textarea");
            if (!area) throw new Error("no edit field");
            area.value = text;
            area.dispatchEvent(new Event("input"));
        }, `${question} (edited)`);
        await clickVisible(".sr-edit-modal .sr-save-button");

        await browser.waitUntil(
            async () =>
                (await obsidianPage.read(FILES.genetics)).includes(`${question} (edited)::`),
            { timeoutMsg: "the edited text never reached the note" },
        );
        // The card is drawn again after the note was written
        await browser.waitUntil(
            async () => (await currentCardText()).includes(`${question} (edited)`),
            { timeoutMsg: "the edited text was not shown" },
        );
    });

    it("opens the note of the card", async function () {
        await openCard("verbs");
        await clickCardMenuItem("Open card in background");
        await browser.waitUntil(
            async () =>
                browser.execute(
                    (path) =>
                        (window as any).app.workspace
                            .getLeavesOfType("markdown")
                            .some((leaf: any) => leaf.view.file?.path === path),
                    FILES.verbs,
                ),
            { timeoutMsg: "the note was not opened" },
        );
    });

    it("deletes a card once confirmed, when the setting is on", async function () {
        await restartObsidian({ showDeleteButtonInCardView: true });
        const question = await openCard("vocabulary");
        await clickCardMenuItem("Delete Card");
        await confirmModal();

        await browser.waitUntil(
            async () => !(await obsidianPage.read(FILES.vocabulary)).includes(question),
            { timeoutMsg: "the card stayed in the note" },
        );
        expect((await reviewTree())["vocabulary"].total).toBe(DECKS.vocabulary.total - 1);
    });
});

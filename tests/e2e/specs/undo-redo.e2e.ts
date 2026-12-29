import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { FILES } from "../fixtures";
import {
    closeReview,
    currentCardText,
    openDeck,
    rate,
    Rating,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
} from "../helpers";

async function answer(rating: Rating): Promise<void> {
    const card = await currentCardText();
    await showAnswer();
    await rate(rating);
    await waitForNextCard(card);
}

async function waitForCard(text: string): Promise<void> {
    await browser.waitUntil(async () => (await currentCardText()) === text, {
        timeoutMsg: `the card "${text}" was not shown again`,
    });
    await waitForNextCard();
}

// Runs with the default settings, where the next card is drawn at random.
describe("Undo and redo", function () {
    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
        await openDeck("vocabulary");
    });

    after(async function () {
        await closeReview();
    });

    it("walks back and forth through the same cards and schedules", async function () {
        const first = await currentCardText();
        await answer("easy");
        const second = await currentCardText();
        await answer("good");
        const third = await currentCardText();
        const reviewed = await obsidianPage.read(FILES.vocabulary);

        await browser.keys(["Control", "z"]);
        await waitForCard(second);
        await browser.keys(["Control", "z"]);
        await waitForCard(first);
        // Never reviewed cards have the placeholder date
        const undone = await obsidianPage.read(FILES.vocabulary);
        expect(undone.match(/<!--SR:!(?!2000-01-01)/g)).toBeNull();

        await browser.keys(["Control", "Shift", "z"]);
        await waitForCard(second);
        await browser.keys(["Control", "y"]);
        await waitForCard(third);
        expect(await obsidianPage.read(FILES.vocabulary)).toBe(reviewed);
    });

    it("keeps the following cards when a card is answered differently", async function () {
        const third = await currentCardText();
        await answer("good");
        const fourth = await currentCardText();
        await browser.keys(["Control", "z"]);
        await waitForCard(third);
        await answer("easy");
        expect(await currentCardText()).toBe(fourth);
    });
});

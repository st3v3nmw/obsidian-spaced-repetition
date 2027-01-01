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

// Cards with math or embedded notes take a while to draw.
async function delayDrawing(ms: number): Promise<void> {
    await browser.executeObsidian(({ obsidian }, delay) => {
        const renderer = obsidian.MarkdownRenderer as any;
        renderer.originalRender ??= renderer.render;
        renderer.render = async (...args: unknown[]) => {
            await new Promise((resolve) => setTimeout(resolve, delay));
            await renderer.originalRender(...args);
        };
    }, ms);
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

    it("shows only the card that was undone, even if the answer is still being drawn", async function () {
        const last = await currentCardText();
        await browser.keys(["Control", "z"]);
        await waitForNextCard(last);
        const card = await currentCardText();
        await answer("good");
        await delayDrawing(200);
        await showAnswer();
        await browser.keys(["Control", "z"]);
        await waitForCard(card);
        // Long enough for the drawing of the answer to end
        await browser.pause(1000);
        expect(await currentCardText()).toBe(card);
        await waitForNextCard();
        await delayDrawing(0);
    });
});

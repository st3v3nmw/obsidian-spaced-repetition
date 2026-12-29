// @e2e vault=empty
import { expect } from "@wdio/globals";

import {
    closeReview,
    currentCardText,
    openDeck,
    restartObsidian,
    reviewTree,
    showAnswer,
    waitForPluginReady,
    writeNote,
} from "../helpers";

const HIGHLIGHT = "==[123;;]answer[;;hint]==";

const BASE = {
    clozePatterns: [HIGHLIGHT],
    singleLineCardSeparator: "::",
    multilineCardEndMarker: "",
};

// Opens a deck from the tree and returns its first card, question and answer.
async function firstCard(deck: string): Promise<{ question: string; answer: string }> {
    await reviewTree();
    await openDeck(deck);
    const question = await currentCardText();
    await showAnswer();
    const answer = await currentCardText();
    await closeReview();
    return { question, answer };
}

describe("Card patterns", function () {
    before(async function () {
        await waitForPluginReady();
        // A second deck keeps the review on the deck tree. A cloze card survives every separator change.
        await writeNote("Patterns/Filler.md", "#flashcards/filler\n\nA ==filler== card\n");
    });

    it("makes cloze cards from bold text when that pattern is on", async function () {
        await writeNote(
            "Patterns/Bold.md",
            "#flashcards/bold\n\nParis is the **capital** of France.\n",
        );
        await restartObsidian({ ...BASE, clozePatterns: [HIGHLIGHT, "**[123;;]answer[;;hint]**"] });
        const { question, answer } = await firstCard("bold");
        expect(question).toContain("Paris is the [...] of France.");
        expect(answer).toContain("Paris is the capital of France.");
    });

    it("makes cloze cards from curly brackets when that pattern is on", async function () {
        await writeNote(
            "Patterns/Curly.md",
            "#flashcards/curly\n\nBerlin is the {{capital}} of Germany.\n",
        );
        await restartObsidian({ ...BASE, clozePatterns: [HIGHLIGHT, "{{[123;;]answer[;;hint]}}"] });
        const { question } = await firstCard("curly");
        expect(question).toContain("Berlin is the [...] of Germany.");
    });

    it("makes cloze cards from a custom pattern", async function () {
        await writeNote(
            "Patterns/Custom.md",
            "#flashcards/custom\n\nRome is the @@capital@@ of Italy.\n",
        );
        await restartObsidian({ ...BASE, clozePatterns: [HIGHLIGHT, "@@[123;;]answer[;;hint]@@"] });
        const { question } = await firstCard("custom");
        expect(question).toContain("Rome is the [...] of Italy.");
    });

    it("splits single-line cards on another separator", async function () {
        await writeNote(
            "Patterns/Separator.md",
            "#flashcards/separator\n\nCapital of Spain=>Madrid\n\nCapital of Peru::Lima\n",
        );
        await restartObsidian({ ...BASE, singleLineCardSeparator: "=>" });
        const tree = await reviewTree();
        expect(tree["separator"].total).toBe(1);
        const { question, answer } = await firstCard("separator");
        expect(question).toContain("Capital of Spain");
        expect(answer).toContain("Madrid");
    });

    it("keeps blank lines inside a multiline card when an end marker is set", async function () {
        await writeNote(
            "Patterns/Marker.md",
            "#flashcards/marker\n\nFirst part of the question\n\nSecond part of the question\n?\nFirst part of the answer\n\nSecond part of the answer\n---\n",
        );
        await restartObsidian({ ...BASE, multilineCardEndMarker: "---" });
        const { question, answer } = await firstCard("marker");
        expect(question).toContain("Second part of the question");
        expect(answer).toContain("Second part of the answer");
    });
});

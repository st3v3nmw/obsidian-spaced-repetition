// @e2e smoke
import { expect } from "@wdio/globals";

import { capture } from "../capture";
import { CARD_TYPES } from "../fixtures";
import {
    currentCardText,
    openDeck,
    rate,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
} from "../helpers";

// Raw markup that must not reach the reviewer.
const LEAKED_SYNTAX = ["==", "::", ";;", "\\cloze", "^[", "[^"];

describe("Card rendering", function () {
    const fronts: string[] = [];

    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
    });

    it("renders every card without leaking card syntax", async function () {
        const total = Object.values(CARD_TYPES).reduce((a, b) => a + b, 0);
        await openDeck("card-types");
        for (let i = 1; i <= total; i++) {
            const name = `card-rendering/${String(i).padStart(2, "0")}`;
            fronts.push(await currentCardText());
            await capture(`${name}-question`, { selector: ".sr-view" });
            await showAnswer();
            await capture(`${name}-answer`, { selector: ".sr-view" });
            await rate("good");
            if (i < total) await waitForNextCard(fronts[i - 1]);
        }

        for (const front of fronts) {
            expect(front).not.toBe("");
            for (const syntax of LEAKED_SYNTAX) {
                expect(front).not.toContain(syntax);
            }
        }
        // Four cloze notes, two cards each, each with a blank.
        expect(fronts.filter((front) => /\[[^\]]+\]/.test(front))).toHaveLength(8);
    });

    it("shows the question above the options of a multiple choice card", function () {
        const card = fronts.find((front) => front.includes("Venus"));
        expect(card).toContain("Which planet is closest to the sun?");
    });
});

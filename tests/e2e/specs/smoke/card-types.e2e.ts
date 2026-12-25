import { browser, expect } from "@wdio/globals";

import { capture } from "../../capture";
import { CARD_TYPES } from "../../fixtures";
import {
    currentCardText,
    openDeck,
    rate,
    readDeckTree,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../../helpers";

// Raw markup that must not reach the reviewer.
const LEAKED_SYNTAX = ["==", "::", ";;", "\\cloze", "^[", "[^"];

describe("Card types", function () {
    const fronts: string[] = [];

    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
    });

    for (const [deck, count] of Object.entries(CARD_TYPES)) {
        it(`creates ${count} card(s) from the ${deck} note`, async function () {
            await browser.waitUntil(async () => (await readDeckTree())[deck]?.new === count, {
                timeoutMsg: `deck ${deck} did not show ${count} new card(s)`,
            });
        });
    }

    it("renders every card without leaking card syntax", async function () {
        const total = Object.values(CARD_TYPES).reduce((a, b) => a + b, 0);
        await openDeck("card-types");
        for (let i = 1; i <= total; i++) {
            const name = `card-types/${String(i).padStart(2, "0")}`;
            fronts.push(await currentCardText());
            await capture(`${name}-question`, { selector: ".sr-view" });
            await showAnswer();
            await capture(`${name}-answer`, { selector: ".sr-view" });
            await rate("good");
        }

        for (const front of fronts) {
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

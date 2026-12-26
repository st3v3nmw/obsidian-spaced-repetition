// @e2e smoke
import { browser, expect } from "@wdio/globals";

import { capture } from "../capture";
import { ALL_DECKS, CARD_TYPES, DECKS, IGNORED_DECKS } from "../fixtures";
import {
    cardStatusBarText,
    readDeckTree,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

describe("Flashcard discovery", function () {
    let tree: Awaited<ReturnType<typeof readDeckTree>>;

    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
        await browser.waitUntil(async () => "All Decks" in (tree = await readDeckTree()), {
            timeoutMsg: "deck tree never showed",
        });
        await capture("discovery/deck-tree", { selector: ".sr-view", state: { tree } });
        await capture("discovery/status-bar", { selector: ".status-bar" });
    });

    it("counts the due, new and later cards of every deck", function () {
        expect(tree["All Decks"]).toEqual(ALL_DECKS);
        for (const [deck, counts] of Object.entries(DECKS)) {
            expect(tree[deck]).toEqual(counts);
        }
    });

    it("makes cards from every card type note", function () {
        for (const [deck, count] of Object.entries(CARD_TYPES)) {
            expect(tree[deck]?.new).toBe(count);
        }
    });

    it("leaves out ignored files, notes without a flashcard tag and suspended cards", function () {
        for (const deck of IGNORED_DECKS) {
            expect(Object.keys(tree)).not.toContain(deck);
        }
        // Four counted cards plus one suspended.
        expect(tree["cells"].total).toBe(4);
    });

    it("counts new cards as due in the status bar", async function () {
        expect(await cardStatusBarText()).toBe(`${ALL_DECKS.due + ALL_DECKS.new} card(s) due`);
    });
});

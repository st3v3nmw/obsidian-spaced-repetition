// @e2e smoke
import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { ALL_DECKS, FILES } from "../fixtures";
import {
    openDeck,
    readDeckTree,
    restartObsidian,
    reviewCards,
    startFlashcardReview,
} from "../helpers";

describe("FSRS scheduling", function () {
    before(async function () {
        await restartObsidian({ algorithm: "FSRS" });
        await startFlashcardReview();
    });

    it("still finds every card in a vault whose cards were scheduled by SM-2", async function () {
        await browser.waitUntil(async () => "All Decks" in (await readDeckTree()), {
            timeoutMsg: "deck tree never showed",
        });
        expect((await readDeckTree())["All Decks"].total).toBe(ALL_DECKS.total);
    });

    it("writes FSRS data into the note when a new card is rated", async function () {
        await openDeck("genetics");
        await reviewCards(1, "good");

        await browser.waitUntil(
            async () => (await obsidianPage.read(FILES.genetics)).includes("!fsrs"),
            { timeoutMsg: "no FSRS scheduling comment was written" },
        );
    });
});

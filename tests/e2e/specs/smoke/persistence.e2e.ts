import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { DECKS, FILES } from "../../fixtures";
import {
    isoDate,
    openDeck,
    readDeckTree,
    restartObsidian,
    reviewCards,
    startFlashcardReview,
    waitForPluginReady,
} from "../../helpers";

describe("Scheduling persistence", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("keeps a reviewed card scheduled after Obsidian restarts", async function () {
        await startFlashcardReview();
        await openDeck("cells");
        await reviewCards(1, "good");

        await browser.waitUntil(
            async () =>
                (await obsidianPage.read(FILES.cells)).match(
                    /assemble proteins from amino acids\.\n<!--SR:!(\S+?),/,
                )?.[1] > isoDate(0),
            { timeoutMsg: "the reviewed card was not rescheduled" },
        );

        await restartObsidian();
        await startFlashcardReview();
        await browser.waitUntil(async () => "cells" in (await readDeckTree()), {
            timeoutMsg: "deck tree never showed after the restart",
        });

        // One due card moved to later.
        expect((await readDeckTree())["cells"]).toEqual({
            due: DECKS.cells.due - 1,
            new: DECKS.cells.new,
            later: DECKS.cells.later + 1,
            total: DECKS.cells.total,
        });
    });
});

import { browser, expect } from "@wdio/globals";

import {
    closeReview,
    currentCardText,
    openDeck,
    restartObsidian,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

const contextText = () =>
    browser.execute(
        () =>
            [...document.querySelectorAll<HTMLElement>(".sr-context")]
                .find((e) => e.offsetParent !== null)
                ?.textContent?.trim() ?? null,
    );

describe("Review options", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("shows the note and its heading above the card", async function () {
        await startFlashcardReview();
        await openDeck("africa");
        expect(await contextText()).toBe("Africa > Capitals");
        expect((await currentCardText()).split("\n")[0]).toBe("Africa > Capitals");
    });

    it("leaves the note and heading out when the setting is off", async function () {
        await closeReview();
        await restartObsidian({ showContextInCards: false });
        await startFlashcardReview();
        await openDeck("africa");
        expect(await contextText()).toBeNull();
        expect(await currentCardText()).not.toContain(">");
    });
});

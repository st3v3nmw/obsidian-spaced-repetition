import { browser, expect } from "@wdio/globals";

import { capture } from "../capture";
import {
    isMobileRun,
    openDeck,
    restartObsidian,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

describe("Review in a tab", function () {
    before(async function () {
        await waitForPluginReady();
        await restartObsidian({ openViewInNewTab: true, openViewInNewTabMobile: true });
        await startFlashcardReview();
    });

    after(async function () {
        await browser.execute((type) => {
            (window as any).app.workspace.detachLeavesOfType(type);
        }, "spaced-repetition-tab-view");
    });

    it("opens the review as a tab instead of a modal", async function () {
        await capture("tab-view/deck-tree", { selector: ".sr-tab-view" });
        const state = await browser.execute(() => ({
            tab: !!document.querySelector(".sr-tab-view"),
            modal: !!document.querySelector("#sr-modal-view"),
            marked: document.body.classList.contains("sr-tab-view-open"),
        }));
        expect(state).toEqual({ tab: true, modal: false, marked: true });
    });

    it("clears the tab padding", async function () {
        const padding = await browser.execute(() => {
            const style = getComputedStyle(document.querySelector(".sr-tab-view") as Element);
            return [style.paddingTop, style.paddingRight, style.paddingLeft].join(" ");
        });
        expect(padding).toBe("0px 0px 0px");
    });

    it("moves the mobile navbar into the layout while the tab is open", async function () {
        if (!isMobileRun()) return;
        const position = await browser.execute(() => {
            const navbar = document.querySelector<HTMLElement>(".mobile-navbar");
            return navbar ? getComputedStyle(navbar).position : null;
        });
        expect(position).toBe("relative");
    });

    it("shows a card question and answer in the tab", async function () {
        await openDeck("africa");
        await capture("tab-view/question", { selector: ".sr-tab-view" });
        await showAnswer();
        await capture("tab-view/answer", { selector: ".sr-tab-view" });
    });
});

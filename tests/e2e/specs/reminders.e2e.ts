import { browser, expect } from "@wdio/globals";

import { closeReview, readDeckTree, restartObsidian, waitForPluginReady } from "../helpers";

const MESSAGE = "Cards are waiting for you";

const REMINDERS = {
    enableReviewReminders: true,
    reviewReminderCheckOnStartup: true,
    reviewReminderAutoOpen: false,
    reviewReminderShowNotice: true,
    reviewReminderPlaySound: false,
    reviewReminderBounceDock: false,
    reviewReminderMessage: MESSAGE,
};

const noticeTexts = () =>
    browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".notice")].map((e) => e.textContent ?? ""),
    );

const reviewOpen = () =>
    browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".sr-view")].some(
            (e) => e.offsetParent !== null,
        ),
    );

describe("Reminders", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("stays quiet when reminders are off", async function () {
        await restartObsidian({ ...REMINDERS, enableReviewReminders: false });
        await browser.pause(3000);
        expect((await noticeTexts()).some((text) => text.includes(MESSAGE))).toBe(false);
        expect(await reviewOpen()).toBe(false);
    });

    it("shows a notice at startup when cards are due", async function () {
        await restartObsidian(REMINDERS);
        await browser.waitUntil(
            async () => (await noticeTexts()).some((text) => text.includes(MESSAGE)),
            { timeoutMsg: "no reminder notice showed" },
        );
        expect(await reviewOpen()).toBe(false);
    });

    it("uses a default message when none is set", async function () {
        await restartObsidian({ ...REMINDERS, reviewReminderMessage: "" });
        await browser.waitUntil(
            async () =>
                (await noticeTexts()).some((text) =>
                    text.includes("Flashcards are ready to review"),
                ),
            { timeoutMsg: "no default reminder showed" },
        );
    });

    it("leaves out the notice when that channel is off", async function () {
        await restartObsidian({ ...REMINDERS, reviewReminderShowNotice: false });
        await browser.pause(3000);
        expect((await noticeTexts()).some((text) => text.includes(MESSAGE))).toBe(false);
    });

    it("opens the review by itself when auto open is on", async function () {
        await restartObsidian({ ...REMINDERS, reviewReminderAutoOpen: true });
        await browser.waitUntil(reviewOpen, { timeoutMsg: "the review did not open" });
        await browser.waitUntil(async () => "All Decks" in (await readDeckTree()), {
            timeoutMsg: "the deck tree did not show",
        });
        await closeReview();
    });
});

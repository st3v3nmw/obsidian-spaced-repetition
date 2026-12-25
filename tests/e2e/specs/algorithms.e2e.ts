import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { DECKS } from "../fixtures";
import {
    closeReview,
    currentCardText,
    isoDate,
    openDeck,
    rate,
    type Rating,
    restartObsidian,
    reviewTree,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
    writeNote,
} from "../helpers";

const RATINGS: Rating[] = ["good", "easy", "hard", "again"];

function deckNote(tag: string): string {
    return `#flashcards/${tag}\n\n${[1, 2, 3, 4].map((n) => `${tag} question ${n}::Answer ${n}`).join("\n\n")}\n`;
}

// The interval each response button promises, by response.
async function buttonIntervals(): Promise<Record<string, string>> {
    const labels: string[] = await browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".sr-response-button")]
            .filter((b) => b.offsetParent !== null)
            .map((b) => b.textContent ?? ""),
    );
    const intervals: Record<string, string> = {};
    for (const label of labels) {
        const [, response, interval] = label.match(/(Again|Hard|Good|Easy) - (.+)$/) ?? [];
        if (response) intervals[response.toLowerCase()] = interval;
    }
    return intervals;
}

interface Rated {
    buttons: Record<string, string>;
    comment: string;
}

// Rates the first four cards of a deck, one response each, and reads what was written for each.
async function rateFourCards(file: string, deck: string): Promise<Record<Rating, Rated>> {
    await closeReview();
    await startFlashcardReview();
    await openDeck(deck);
    const rated = {} as Record<Rating, Rated>;
    for (const response of RATINGS) {
        const front = await currentCardText();
        const question = front.trim().split("\n").pop() ?? "";
        await showAnswer();
        const buttons = await buttonIntervals();
        await rate(response);
        let comment = "";
        await browser.waitUntil(
            async () => {
                const lines = (await obsidianPage.read(file)).split("\n");
                comment = lines[lines.findIndex((line) => line.startsWith(question)) + 1] ?? "";
                return comment.startsWith("<!--SR:");
            },
            { timeoutMsg: `nothing was written for a card rated ${response}` },
        );
        rated[response] = { buttons, comment };
        if (response !== "again") await waitForNextCard(front);
    }
    return rated;
}

const STUDY_DECKS = ["africa", "europe", "cells", "genetics", "verbs", "vocabulary", "exams"];

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

describe("Algorithms", function () {
    before(async function () {
        await waitForPluginReady();
        await writeNote("Algorithms/Sm2.md", deckNote("sm2-cards"));
        await writeNote("Algorithms/Fsrs.md", deckNote("fsrs-cards"));
    });

    it("SM-2 writes the schedule its buttons promise", async function () {
        const rated = await rateFourCards("Algorithms/Sm2.md", "sm2-cards");

        for (const { buttons } of Object.values(rated)) {
            expect(buttons).toEqual({
                again: "1 min",
                hard: "1 day(s)",
                good: "3 day(s)",
                easy: "4 day(s)",
            });
        }
        expect(rated.good.comment).toBe(`<!--SR:!${isoDate(3)},3,250-->`);
        expect(rated.easy.comment).toBe(`<!--SR:!${isoDate(4)},4,270-->`);
        expect(rated.hard.comment).toBe(`<!--SR:!${isoDate(1)},1,230-->`);
        expect(rated.again.comment).toBe(`<!--SR:!${isoDate(0)},0,230-->`);
    });

    it("FSRS writes the schedule its buttons promise", async function () {
        await restartObsidian({ algorithm: "FSRS" });
        const rated = await rateFourCards("Algorithms/Fsrs.md", "fsrs-cards");

        // A new card starts with learning steps, and only Easy graduates it straight away.
        for (const { buttons } of Object.values(rated)) {
            expect(buttons).toEqual({
                again: "1 min",
                hard: "6 min",
                good: "10 min",
                easy: "8 day(s)",
            });
        }

        // How far the due time lies after the review, which is the last field.
        const wait = (comment: string) => {
            const [, due, , reviewed] =
                comment.match(/^<!--SR:!fsrs,(\S+?),(\d+),.*,(\S+?)-->$/) ?? [];
            return {
                interval: Number(comment.split(",")[2]),
                ms: new Date(due).getTime() - new Date(reviewed).getTime(),
            };
        };
        expect(wait(rated.again.comment)).toEqual({ interval: 0, ms: MINUTE });
        expect(wait(rated.hard.comment)).toEqual({ interval: 0, ms: 6 * MINUTE });
        expect(wait(rated.good.comment)).toEqual({ interval: 0, ms: 10 * MINUTE });
        expect(wait(rated.easy.comment)).toEqual({ interval: 8, ms: 8 * DAY });
    });

    it("counts the same cards under either algorithm", async function () {
        const counts = async (algorithm: string) => {
            await restartObsidian({ algorithm });
            const tree = await reviewTree();
            expect(tree["fsrs-cards"].total).toBe(4);
            expect(tree["sm2-cards"].total).toBe(4);
            return Object.fromEntries(STUDY_DECKS.map((deck) => [deck, tree[deck]]));
        };

        const expected = Object.fromEntries(STUDY_DECKS.map((deck) => [deck, DECKS[deck]]));
        expect(await counts("FSRS")).toEqual(expected);
        expect(await counts("SM-2-OSR")).toEqual(expected);
    });
});

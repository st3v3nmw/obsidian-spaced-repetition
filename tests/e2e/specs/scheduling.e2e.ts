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
    showAnswerAndRate,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
    withoutCardIds,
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
                const lines = withoutCardIds(await obsidianPage.read(file)).split("\n");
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

const DEFAULTS = {
    algorithm: "SM-2-OSR",
    maximumInterval: 36525,
    loadBalance: true,
    startOfDay: "00:00:00",
};

async function useSettings(overrides: Record<string, unknown> = {}): Promise<void> {
    await closeReview();
    await restartObsidian({ ...DEFAULTS, ...overrides });
}

// Rates the only due card of a deck Good and returns the interval written after its question.
async function rateGood(deck: string, file: string, question: string): Promise<number> {
    await startFlashcardReview();
    await openDeck(deck);
    await showAnswerAndRate("good");
    let interval = 0;
    await browser.waitUntil(
        async () => {
            const note = await obsidianPage.read(file);
            const match = note.match(
                new RegExp(`${question}\\n<!--SR:!(\\S+?),(\\d+(?:\\.\\d+)?),`),
            );
            if (!match || match[1] === isoDate(0)) return false;
            interval = Number(match[2]);
            return true;
        },
        { timeoutMsg: "the card was not rescheduled" },
    );
    return interval;
}

async function rateNew(deck: string, file: string): Promise<void> {
    await startFlashcardReview();
    await openDeck(deck);
    await showAnswerAndRate("good");
    await browser.waitUntil(
        async () => withoutCardIds(await obsidianPage.read(file)).includes("<!--SR:"),
        { timeoutMsg: "the card was not scheduled" },
    );
}

async function dueDate(file: string, question: string): Promise<string | undefined> {
    const note = await obsidianPage.read(file);
    return note.match(new RegExp(`${question}\\n<!--SR:!(\\S+?),`))?.[1];
}

describe("Scheduling", function () {
    before(async function () {
        await waitForPluginReady();
    });

    describe("algorithms", function () {
        before(async function () {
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
                    easy: "1.8 month(s)",
                });
            }

            // How far the due time lies after the review, which is the last field. New cards use FSRS-7, with
            // intervals in fractional days.
            const wait = (comment: string) => {
                const [, due, interval, reviewed] =
                    comment.match(/^<!--SR:!fsrs7,(\S+?),([\d.]+),.*,(\S+?)-->$/) ?? [];
                const ms = new Date(due).getTime() - new Date(reviewed).getTime();
                expect(ms / DAY).toBeCloseTo(Number(interval), 6);
                return ms;
            };
            expect(wait(rated.again.comment)).toBe(MINUTE);
            // Shown as 6 min on the button
            expect(wait(rated.hard.comment)).toBe(5.5 * MINUTE);
            expect(wait(rated.good.comment)).toBe(10 * MINUTE);
            expect(Math.round(wait(rated.easy.comment) / DAY)).toBe(54);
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

    describe("start of day, maximum interval and load balancing", function () {
        // A start of day this late in the evening is still ahead for the rest of the day.
        const nearMidnight = () => {
            const now = new Date();
            return now.getHours() === 23 && now.getMinutes() >= 58;
        };

        it("dates a review before the start of the day as the day before", async function () {
            if (nearMidnight()) return this.skip();
            await writeNote("Scheduling/Early.md", "#flashcards/early\n\nEarly card::x\n");
            await writeNote("Scheduling/Late.md", "#flashcards/late\n\nLate card::x\n");

            await useSettings();
            await rateNew("late", "Scheduling/Late.md");
            expect(await dueDate("Scheduling/Late.md", "Late card::x")).toBe(isoDate(3));

            await useSettings({ startOfDay: "23:59:59" });
            await rateNew("early", "Scheduling/Early.md");
            expect(await dueDate("Scheduling/Early.md", "Early card::x")).toBe(isoDate(2));
        });

        it("dates a review before a round start of day as the day before", async function () {
            if (nearMidnight()) return this.skip();
            await writeNote("Scheduling/Round.md", "#flashcards/round\n\nRound card::x\n");
            await useSettings({ startOfDay: "23:59:00" });
            await rateNew("round", "Scheduling/Round.md");
            expect(await dueDate("Scheduling/Round.md", "Round card::x")).toBe(isoDate(2));
        });

        it("caps a new interval at the maximum interval", async function () {
            await writeNote(
                "Scheduling/Capped.md",
                `#flashcards/capped\n\nCapped card::x\n<!--SR:!${isoDate(0)},30,250-->\n`,
            );
            await writeNote(
                "Scheduling/Uncapped.md",
                `#flashcards/uncapped\n\nUncapped card::x\n<!--SR:!${isoDate(0)},30,250-->\n`,
            );
            await useSettings({ maximumInterval: 10, loadBalance: false });
            expect(await rateGood("capped", "Scheduling/Capped.md", "Capped card::x")).toBe(10);

            await useSettings({ loadBalance: false });
            expect(await rateGood("uncapped", "Scheduling/Uncapped.md", "Uncapped card::x")).toBe(
                75,
            );
        });

        it("moves a new interval off a crowded day when load balancing is on", async function () {
            // Good on a 30 day card with ease 250 gives 75 days, and two other cards are already due that day.
            const crowd = `<!--SR:!${isoDate(75)},30,250-->`;
            await writeNote(
                "Scheduling/Crowd.md",
                `#flashcards/crowd\n\nCrowd one::x\n${crowd}\n\nCrowd two::x\n${crowd}\n`,
            );
            await writeNote(
                "Scheduling/Balanced.md",
                `#flashcards/balanced\n\nBalanced card::x\n<!--SR:!${isoDate(0)},30,250-->\n`,
            );
            await useSettings({ loadBalance: true });
            const interval = await rateGood(
                "balanced",
                "Scheduling/Balanced.md",
                "Balanced card::x",
            );
            expect(interval).not.toBe(75);
            expect(interval).toBeGreaterThanOrEqual(72);
            expect(interval).toBeLessThanOrEqual(78);
        });
    });
});

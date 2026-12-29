import { $, browser, expect } from "@wdio/globals";

import { capture } from "../capture";
import { CARD_TYPES } from "../fixtures";
import {
    closeReview,
    currentCardText,
    openDeck,
    rate,
    restartObsidian,
    reviewTree,
    showAnswer,
    startFlashcardReview,
    waitForNextCard,
    waitForPluginReady,
    writeNote,
} from "../helpers";

// Raw markup that must not reach the reviewer.
const LEAKED_SYNTAX = ["==", "::", ";;", "\\cloze", "^[", "[^"];

const MULTIPLE_CHOICE_CARD = [
    "Which planet is closest to the sun?",
    "- [ ] Venus",
    "- [x] Mercury",
    "- [ ] Mars",
    "?",
    "Mercury is the closest planet to the sun.",
].join("\n");

// The options these tests change, so each restart begins from the defaults.
const DEFAULTS = {
    showContextInCards: true,
    convertClozePatternsToInputs: false,
    showIntervalInReviewButtons: true,
    flashcardGoodText: "Good",
};

async function useSettings(overrides: Record<string, unknown> = {}): Promise<void> {
    await closeReview();
    await restartObsidian({ ...DEFAULTS, ...overrides });
}

const contextText = () =>
    browser.execute(
        () =>
            [...document.querySelectorAll<HTMLElement>(".sr-context")]
                .find((e) => e.offsetParent !== null)
                ?.textContent?.trim() ?? null,
    );

const answerShowing = () =>
    browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".sr-response-button")].some(
            (e) => e.offsetParent !== null,
        ),
    );

// Each button holds a long label for wide windows and a short one for narrow windows.
const buttonLabels = (kind: "large" | "small") =>
    browser.execute(
        (cls) =>
            [...document.querySelectorAll<HTMLElement>(".sr-response-button")]
                .filter((e) => e.offsetParent !== null)
                .map((e) => e.querySelector(`.sr-${cls}-text`)?.textContent?.trim() ?? ""),
        kind,
    );

// Classes of the options that are marked once the answer shows.
async function optionMarks(): Promise<{ correct: string[]; wrong: string[]; selected: string[] }> {
    return browser.execute(() => {
        const texts = (cls: string) =>
            [...document.querySelectorAll<HTMLElement>(`.sr-content li.${cls}`)]
                .filter((e) => e.offsetParent !== null)
                .map((e) => e.textContent?.trim() ?? "");
        return {
            correct: texts("sr-multiple-choice-correct"),
            wrong: texts("sr-multiple-choice-wrong"),
            selected: texts("sr-multiple-choice-selected"),
        };
    });
}

async function clickOption(label: string): Promise<void> {
    await browser.waitUntil(
        async () =>
            browser.execute((text) => {
                const option = [
                    ...document.querySelectorAll<HTMLElement>("li.sr-multiple-choice-option"),
                ].find((e) => e.offsetParent !== null && e.textContent?.trim() === text);
                option?.click();
                return !!option;
            }, label),
        { timeoutMsg: `no option "${label}" to click` },
    );
}

const clozeStyle = async (selector: string) =>
    browser.execute((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const style = getComputedStyle(el);
        return { color: style.color, decoration: style.textDecorationLine };
    }, selector);

describe("Card display", function () {
    before(async function () {
        await waitForPluginReady();
    });

    describe("every card type", function () {
        const fronts: string[] = [];

        before(async function () {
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

    describe("multiple choice", function () {
        before(async function () {
            await useSettings();
            await writeNote("Display/Right.md", `#flashcards/right\n\n${MULTIPLE_CHOICE_CARD}\n`);
            await writeNote("Display/Wrong.md", `#flashcards/wrong\n\n${MULTIPLE_CHOICE_CARD}\n`);
        });

        it("marks the right option green when it is clicked", async function () {
            await reviewTree();
            await openDeck("right");
            await clickOption("Mercury");
            await browser.waitUntil(answerShowing, {
                timeoutMsg: "clicking an option did not answer",
            });
            expect(await optionMarks()).toEqual({
                correct: ["Mercury"],
                wrong: [],
                selected: [],
            });
        });

        it("marks the clicked option and the right one when the choice is wrong", async function () {
            await reviewTree();
            await openDeck("wrong");
            await clickOption("Venus");
            await browser.waitUntil(answerShowing, {
                timeoutMsg: "clicking an option did not answer",
            });
            expect(await optionMarks()).toEqual({
                correct: ["Mercury"],
                wrong: ["Venus"],
                selected: [],
            });
        });
    });

    describe("typed cloze answers", function () {
        before(async function () {
            await writeNote(
                "Display/Typed.md",
                "#flashcards/typed\n\nThe ==Pacific== is the largest ocean.\n",
            );
            await useSettings({ convertClozePatternsToInputs: true });
        });

        it("compares a typed answer with the hidden words when cloze inputs are on", async function () {
            await reviewTree();
            await openDeck("typed");

            const input = await $(".cloze-input");
            await input.setValue("Atlantic");
            await browser.keys("Enter");
            await browser.waitUntil(answerShowing, {
                timeoutMsg: "Enter did not show the answer",
            });
            const wrong = await browser.execute(
                () => document.querySelector(".cloze-answer-wrong")?.textContent,
            );
            expect(wrong).toBe("Pacific");
            expect(await currentCardText()).toContain("Atlantic");
            expect(await clozeStyle(".cloze-answer-incorrect")).toEqual({
                color: "rgb(255, 0, 0)",
                decoration: "line-through",
            });
            expect(await clozeStyle(".cloze-answer-wrong")).toEqual({
                color: "rgb(0, 128, 0)",
                decoration: "none",
            });
        });

        it("shows a typed answer that matches as correct", async function () {
            await reviewTree();
            await openDeck("typed");
            const input = await $(".cloze-input");
            await input.setValue("Pacific");
            await browser.keys("Enter");
            await browser.waitUntil(answerShowing, {
                timeoutMsg: "Enter did not show the answer",
            });
            expect(
                await browser.execute(() => document.querySelector(".cloze-answer-wrong")),
            ).toBeNull();
            expect(await currentCardText()).toContain("Pacific");
            expect(await clozeStyle(".cloze-answer-correct")).toEqual({
                color: "rgb(0, 128, 0)",
                decoration: "none",
            });
        });
    });

    describe("context line", function () {
        it("shows the note and its heading above the card", async function () {
            await useSettings();
            await startFlashcardReview();
            await openDeck("africa");
            expect(await contextText()).toBe("Africa > Capitals");
            expect((await currentCardText()).split("\n")[0]).toBe("Africa > Capitals");
        });

        it("leaves the note and heading out when the setting is off", async function () {
            await useSettings({ showContextInCards: false });
            await startFlashcardReview();
            await openDeck("africa");
            expect(await contextText()).toBeNull();
            expect(await currentCardText()).not.toContain(">");
        });
    });

    describe("answer buttons", function () {
        before(async function () {
            await writeNote("Display/Labels.md", "#flashcards/labels\n\nOne::1\n\nTwo::2\n");
        });

        it("labels the answer buttons with the next interval", async function () {
            await useSettings();
            await startFlashcardReview();
            await openDeck("labels");
            await showAnswer();
            expect(await buttonLabels("small")).toEqual(["1m", "1d", "3d", "4d"]);
            expect(await buttonLabels("large")).toEqual([
                "Again - 1 min",
                "Hard - 1 day(s)",
                "Good - 3 day(s)",
                "Easy - 4 day(s)",
            ]);
        });

        it("drops the interval from the buttons and renames them when asked", async function () {
            await useSettings({
                showIntervalInReviewButtons: false,
                flashcardGoodText: "Nailed it",
            });
            await startFlashcardReview();
            await openDeck("labels");
            await showAnswer();
            expect(await buttonLabels("large")).toEqual(["Again", "Hard", "Nailed it", "Easy"]);
            expect(await buttonLabels("small")).toEqual(["Again", "Hard", "Nailed it", "Easy"]);
        });
    });
});

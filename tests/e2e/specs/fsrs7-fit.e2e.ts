import { browser, expect } from "@wdio/globals";
import { FSRS7Model } from "ts-fsrs/models/fsrs-7";
import { obsidianPage } from "wdio-obsidian-service";

import { simulateLearner } from "../../simulated-learner";
import {
    closeReview,
    currentCardText,
    openDeck,
    openSettingsTab,
    PLUGIN_ID,
    readDataJson,
    restartObsidian,
    showAnswerAndRate,
    startFlashcardReview,
    waitForPluginReady,
    writeNote,
} from "../helpers";

const NOTE = "Simulated.md";
const HISTORY_FILE = `.obsidian/plugins/${PLUGIN_ID}/history/events-2026-01-simulated.jsonl`;
const DAY_MS = 24 * 60 * 60 * 1000;

const fitSettings = async () => (await readDataJson()).settings;

// The FSRS-7 fields of the card's scheduling comment
async function scheduleOf(cardId: string) {
    const note = await obsidianPage.read(NOTE);
    const comment = note.split("\n").find((line) => line.includes(`,id=${cardId}-->`)) ?? "";
    const fields = comment.slice("<!--SR:!fsrs7,".length).split(",");
    return {
        stability: Number(fields[2]),
        stabilityFast: Number(fields[3]),
        difficulty: Number(fields[4]),
        lastReview: Date.parse(fields[9]),
    };
}

// What the settings say about the weights
async function weightsSetting() {
    await openSettingsTab();
    return browser.execute(async () => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const find = (selector: string, name: string) => {
            const setting = [...root.querySelectorAll<HTMLElement>(selector)].find(
                (e) => e.querySelector(".setting-item-name")?.textContent?.trim() === name,
            );
            if (!setting) throw new Error(`no "${name}" in the settings`);
            return setting;
        };
        const openPage = () =>
            root.querySelector(".sr-settings-page:not(.sr-is-hidden) .sr-settings-page-header")
                ?.textContent;
        find(".sr-settings-page-title-setting", "Scheduling").click();
        find(".setting-item", "FSRS advanced settings").click();
        const page = openPage();
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const setting = find(".setting-item", "FSRS-7 weights");
        const result = {
            page,
            description: setting.querySelector(".setting-item-description")?.textContent,
            weights: setting.querySelector("textarea")?.value,
            canFit: !setting.querySelector("button")?.disabled,
            pageBefore: "",
        };
        root.querySelector<HTMLElement>(
            ".sr-settings-page:not(.sr-is-hidden) .sr-settings-page-back-button",
        )?.click();
        result.pageBefore = openPage() ?? "";
        return result;
    });
}

describe("Fitting FSRS-7 to the usage history", function () {
    // This learner forgets four times faster than FSRS-7 expects by default
    const learner = simulateLearner({
        seed: 1,
        cards: 150,
        days: 120,
        end: Date.now() - 60 * 60 * 1000,
        forgetting: 4,
    });

    before(async function () {
        await waitForPluginReady();
        const cards = learner.cards.map(
            ({ id, comment }) => `Question ${id}::Answer\n<!--SR:${comment}-->`,
        );
        await writeNote(NOTE, `#flashcards/simulated\n\n${cards.join("\n\n")}\n`);
    });

    it("keeps the default weights as long as there is little history", async function () {
        const events = learner.events.slice(0, 500);
        await obsidianPage.write(HISTORY_FILE, events.map((e) => JSON.stringify(e)).join("\n"));
        await restartObsidian({ algorithm: "FSRS" });
        await browser.pause(2000);
        const settings = await browser.execute(
            (id) => (window as any).app.plugins.plugins[id].dataManager.settingsManager.settings,
            PLUGIN_ID,
        );
        expect(settings.fsrs7LastFit).toBeNull();
        expect(settings.fsrs7Weights).toBeNull();

        const setting = await weightsSetting();
        expect(setting.page).toBe("FSRS advanced settings");
        expect(setting.pageBefore).toBe("Scheduling");
        expect(setting.description).toContain("445 usable reviews, a fit needs 1000");
        expect(setting.canFit).toBe(false);
    });

    it("fits the weights by itself once there is enough", async function () {
        await obsidianPage.write(
            HISTORY_FILE,
            learner.events.map((e) => JSON.stringify(e)).join("\n"),
        );
        await restartObsidian();
        await browser.waitUntil(async () => (await fitSettings())?.fsrs7LastFit != null, {
            timeout: 30000,
            timeoutMsg: "the weights were not fitted",
        });
        const { fsrs7Weights, fsrs7LastFit } = await fitSettings();
        expect(fsrs7LastFit.accepted).toBe(true);
        expect(fsrs7LastFit.fittedLogLoss).toBeLessThan(fsrs7LastFit.currentLogLoss);
        expect(fsrs7Weights).toHaveLength(34);

        const setting = await weightsSetting();
        expect(setting.description).toContain("The new weights are in use");
        expect(setting.weights).toBe(fsrs7Weights.join(", "));
        expect(setting.canFit).toBe(true);
        await browser.execute(() => (window as any).app.setting.close());
    });

    it("schedules with the new weights, starting from recalculated memory states", async function () {
        const { fsrs7Weights } = await fitSettings();
        expect(fsrs7Weights).toHaveLength(34);
        await startFlashcardReview();
        await openDeck("simulated");
        const cardId = /Question (sim\d+)/.exec(await currentCardText())?.[1] ?? "";
        const before = await scheduleOf(cardId);
        await showAnswerAndRate("good");
        await browser.waitUntil(
            async () => (await scheduleOf(cardId)).lastReview > before.lastReview,
            { timeoutMsg: "the review was not written" },
        );
        const after = await scheduleOf(cardId);
        await closeReview();

        const grades = { again: 1, hard: 2, good: 3, easy: 4 } as const;
        const reviews = learner.events.filter((event) => event.cardId === cardId);
        const times = reviews.map((event) => event.ts - 20);
        const history = reviews.map((event, i) => ({
            rating: grades[event.response],
            deltaT: i === 0 ? 0 : (times[i] - times[i - 1]) / DAY_MS,
        }));
        history.push({ rating: 3, deltaT: (after.lastReview - times[times.length - 1]) / DAY_MS });
        const states = FSRS7Model.create({ config: { weights: fsrs7Weights } }).forward({
            history,
        });
        const expected = states[states.length - 1];
        expect(after.stability / expected.stability).toBeCloseTo(1, 5);
        expect(after.stabilityFast / expected.stabilityFast).toBeCloseTo(1, 5);
        expect(after.difficulty).toBeCloseTo(expected.difficulty, 5);
    });
});

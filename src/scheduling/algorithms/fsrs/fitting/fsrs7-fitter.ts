import { SRSettings } from "src/data/settings";
import { IHistoryStore } from "src/history/history-store";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";
import { Fsrs7FitResult } from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import {
    Fsrs7MemoryStates,
    recalculateMemoryStates,
} from "src/scheduling/algorithms/fsrs/fitting/memory-states";
import {
    completeReviewSequences,
    countPredictions,
    LoggedReview,
    ReviewSequence,
} from "src/scheduling/algorithms/fsrs/fitting/review-log";
import { getFsrs7Weights } from "src/scheduling/algorithms/fsrs/fsrs-schedulers";

// With fewer predictions, the 34 weights mostly fit to chance. In simulations, weights fitted to a few hundred
// predictions were often worse than the default weights. From about 1,000 on they were better on average.
export const MIN_PREDICTIONS_TO_FIT = 1000;
// The weights are fitted again when there are this many times the predictions of the last fit. The newest 20% are used to
// test the new weights, so with 1.25 those are the ones the current weights don't know yet.
const REFIT_GROWTH = 1.25;
// Reading the history of several years takes a moment, so it isn't done each time the deck list is shown
const UPDATE_INTERVAL_MS = 24 * 60 * 60 * 1000;

/**
 * The outcome of the last fit, stored in the settings.
 */
export interface Fsrs7FitRecord {
    // ISO 8601
    fittedAt: string;
    predictions: number;
    // See Fsrs7FitResult
    heldOutPredictions: number;
    currentLogLoss: number;
    fittedLogLoss: number;
    // Whether the new weights are used, i.e. whether they were better than the ones before
    accepted: boolean;
}

export interface Fsrs7FitterOptions {
    // The current settings and history store, both can be replaced while the plugin runs
    getSettings: () => SRSettings;
    saveSettings: () => Promise<void>;
    getStore: () => IHistoryStore;
    fit: (request: {
        sequences: LoggedReview[][];
        currentWeights: readonly number[];
    }) => Promise<Fsrs7FitResult>;
    // Whether a card is shown. Its buttons promise intervals, so the algorithm must not change until it is answered.
    isCardShown: () => boolean;
    // Makes the algorithm use the weights in the settings, and these memory states for them
    applyWeights: (memoryStates: Fsrs7MemoryStates) => void;
}

/**
 * Fits the FSRS-7 weights to the usage history, and keeps the memory states of the cards consistent with the weights.
 */
export class Fsrs7Fitter {
    private options: Fsrs7FitterOptions;
    private sequences: ReviewSequence[] = [];
    private lastUpdate: number | null = null;
    // Set while the algorithm doesn't use the current weights yet, because a card was shown when they changed
    private isApplyPending: boolean = false;
    private running: Promise<Fsrs7FitRecord | null> | null = null;
    // An automatic fit that failed isn't tried again until the plugin is reloaded, it would most likely fail again
    private automaticFitFailed: boolean = false;

    constructor(options: Fsrs7FitterOptions) {
        this.options = options;
    }

    get isFitting(): boolean {
        return this.running !== null;
    }

    /**
     * The number of reviews that the weights can be fitted to, as of the last time the history was read.
     */
    get predictionCount(): number {
        return countPredictions(this.sequences);
    }

    get hasEnoughHistory(): boolean {
        return this.predictionCount >= MIN_PREDICTIONS_TO_FIT;
    }

    /**
     * Updates once a day, or if the weights changed while a card was shown. Call it whenever no card is shown.
     */
    async updateIfDue(): Promise<void> {
        if (
            this.isApplyPending ||
            this.lastUpdate === null ||
            Date.now() - this.lastUpdate >= UPDATE_INTERVAL_MS
        ) {
            await this.update();
        }
    }

    /**
     * Reads the usage history and updates the memory states. Fits the weights if there is enough new history.
     */
    async update(): Promise<void> {
        const settings: SRSettings = this.options.getSettings();
        if (settings.algorithm !== SRAlgorithmType.FSRS) return;

        this.lastUpdate = Date.now();
        await this.readHistory();
        this.applyWeights();
        if (!settings.fsrs7AutoFit || !this.isFitDue() || this.isFitting || this.automaticFitFailed)
            return;

        // Reset below, so it stays set if fitting throws
        this.automaticFitFailed = true;
        await this.fit();
        this.automaticFitFailed = false;
    }

    async readHistory(): Promise<void> {
        const { events } = await this.options.getStore().readAll();
        this.sequences = completeReviewSequences(events);
    }

    /**
     * Fits the weights to the history as it was last read. They are only used if they are better than the current ones.
     *
     * @returns {Promise<Fsrs7FitRecord | null>} - Null if the user changed the weights in the meantime. Those are kept.
     */
    fit(): Promise<Fsrs7FitRecord | null> {
        if (!this.hasEnoughHistory) {
            throw new Error(
                `Fitting FSRS-7 needs ${MIN_PREDICTIONS_TO_FIT} predictions, there are ${this.predictionCount}`,
            );
        }
        if (this.running === null) {
            this.running = this.runFit().finally(() => {
                this.running = null;
            });
        }
        return this.running;
    }

    /**
     * Uses the given weights from now on.
     *
     * @param {number[] | null} weights - The weights, or null for the default weights.
     */
    async setWeights(weights: number[] | null): Promise<void> {
        this.options.getSettings().fsrs7Weights = weights;
        await this.options.saveSettings();
        // The cards reviewed since the last update need new memory states, too
        await this.readHistory();
        this.applyWeights();
    }

    private isFitDue(): boolean {
        const lastFit: Fsrs7FitRecord | null = this.options.getSettings().fsrs7LastFit;
        return (
            this.hasEnoughHistory &&
            (lastFit === null || this.predictionCount >= REFIT_GROWTH * lastFit.predictions)
        );
    }

    private async runFit(): Promise<Fsrs7FitRecord | null> {
        const predictions: number = this.predictionCount;
        const weightsBefore: number[] | null = this.options.getSettings().fsrs7Weights;
        const { weights, ...test } = await this.options.fit({
            sequences: this.sequences.map(({ reviews }) => reviews),
            currentWeights: getFsrs7Weights(this.options.getSettings()),
        });
        // The fit was compared to weights that aren't used anymore
        if (this.options.getSettings().fsrs7Weights !== weightsBefore) return null;

        const record: Fsrs7FitRecord = {
            fittedAt: new Date().toISOString(),
            predictions,
            ...test,
            accepted: weights !== null,
        };
        this.options.getSettings().fsrs7LastFit = record;
        if (weights === null) await this.options.saveSettings();
        else await this.setWeights(weights);
        return record;
    }

    private applyWeights(): void {
        this.isApplyPending = this.options.isCardShown();
        if (this.isApplyPending) return;
        this.options.applyWeights(
            recalculateMemoryStates(this.sequences, getFsrs7Weights(this.options.getSettings())),
        );
    }
}

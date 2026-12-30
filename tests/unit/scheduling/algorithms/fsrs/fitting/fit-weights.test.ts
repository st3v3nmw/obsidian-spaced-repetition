import { FSRS7_DEFAULT_WEIGHTS } from "ts-fsrs/models/fsrs-7";

import { HistoryEvent } from "src/history/history-events";
import {
    fitFsrs7Weights,
    predictionLogLoss,
} from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import { recalculateMemoryStates } from "src/scheduling/algorithms/fsrs/fitting/memory-states";
import {
    completeReviewSequences,
    LoggedReview,
    ReviewSequence,
} from "src/scheduling/algorithms/fsrs/fitting/review-log";
import { optimizeWithBinding } from "src/scheduling/algorithms/fsrs/fitting/wasm-optimizer";

import { simulateLearner } from "../../../../../simulated-learner";

const END = Date.parse("2026-06-01T00:00:00Z");

function simulate(seed: number, forgetting: number) {
    const learner = simulateLearner({ seed, cards: 200, days: 120, end: END, forgetting });
    const sequences = completeReviewSequences(learner.events as unknown as HistoryEvent[]);
    return { ...learner, sequences, reviews: sequences.map((sequence) => sequence.reviews) };
}

test("Recalculates the memory states in the notes from the history", () => {
    const { cards, sequences } = simulate(1, 1);
    const states = recalculateMemoryStates(sequences, FSRS7_DEFAULT_WEIGHTS);

    expect(states.size).toEqual(cards.length);
    for (const { id, comment } of cards) {
        const fields = comment.split(",");
        const { lastReview, memoryState } = states.get(id);
        expect(lastReview).toEqual(fields[10]);
        expect(memoryState.stability / Number(fields[3])).toBeCloseTo(1, 6);
        expect(memoryState.stabilityFast / Number(fields[4])).toBeCloseTo(1, 6);
        expect(memoryState.difficulty).toBeCloseTo(Number(fields[5]), 6);
    }
});

test("Only the latest sequence of a card has a memory state", () => {
    const reviews: LoggedReview[] = [{ ts: 0, grade: 3 }];
    const first: ReviewSequence = { cardId: "a", reviews, lastReview: "first" };
    const reset: ReviewSequence = { cardId: "a", reviews: [], lastReview: null };

    expect(recalculateMemoryStates([first], FSRS7_DEFAULT_WEIGHTS).size).toEqual(1);
    expect(recalculateMemoryStates([first, reset], FSRS7_DEFAULT_WEIGHTS).size).toEqual(0);
});

test("The optimizer gets one item per prediction, in the order of the reviews", async () => {
    // Stands in for the WebAssembly module, which Jest can't load. The end-to-end tests use the real one.
    const computeParameters = jest.fn(() => Promise.resolve([...FSRS7_DEFAULT_WEIGHTS]));
    const binding = {
        FSRSBindingReview: class {
            constructor(
                public rating: number,
                public deltaT: number,
            ) {}
        },
        FSRSBindingItem: class {
            constructor(public reviews: unknown[]) {}
        },
        computeParameters,
    };
    const day = (days: number, grade: 1 | 2 | 3 | 4) => ({ ts: days * 24 * 60 * 60 * 1000, grade });
    await optimizeWithBinding(binding as unknown as Parameters<typeof optimizeWithBinding>[0], [
        [day(0, 3), day(2, 3), day(7.5, 1)],
        [day(1, 1)],
        [day(1, 4), day(3, 2)],
    ]);

    const review = (rating: number, deltaT: number) => ({ rating, deltaT });
    expect(computeParameters).toHaveBeenCalledWith(
        [
            { reviews: [review(3, 0), review(3, 2)] },
            { reviews: [review(4, 0), review(2, 2)] },
            { reviews: [review(3, 0), review(3, 2), review(1, 5.5)] },
        ],
        { modelVersion: "FSRS-7", enableShortTerm: true, cardIds: [0, 2, 0] },
    );
});

test("Uses weights that predict better, fitted to all reviews", async () => {
    const { reviews } = simulate(2, 4);
    // This learner forgets faster, so lower first stabilities (the first four weights) are better
    const betterWeights = FSRS7_DEFAULT_WEIGHTS.map((weight, i) => (i < 4 ? weight / 3 : weight));
    const optimize = jest.fn(() => Promise.resolve(betterWeights));
    const result = await fitFsrs7Weights(reviews, FSRS7_DEFAULT_WEIGHTS, optimize);

    expect(result.fittedLogLoss).toBeLessThan(result.currentLogLoss);
    expect(optimize).toHaveBeenCalledTimes(2);
    expect(optimize).toHaveBeenLastCalledWith(reviews);
    result.weights.forEach((weight, i) => expect(weight).toBeCloseTo(betterWeights[i], 3));
    expect(predictionLogLoss(reviews, result.weights, 0)).toBeLessThan(
        predictionLogLoss(reviews, FSRS7_DEFAULT_WEIGHTS, 0),
    );
});

test("Tests the weights with the newest fifth of the reviews, which they don't know", async () => {
    const { reviews } = simulate(4, 4);
    const predictions = reviews.flatMap((sequence) => sequence.slice(1)).length;
    const fittedTo: LoggedReview[][][] = [];
    // Worse than the current weights: everything is forgotten within a day
    const badWeights = FSRS7_DEFAULT_WEIGHTS.map((weight, i) => (i < 4 ? 0.001 : weight));
    const result = await fitFsrs7Weights(reviews, FSRS7_DEFAULT_WEIGHTS, (sequences) => {
        fittedTo.push(sequences);
        return Promise.resolve(badWeights);
    });

    expect(result.weights).toBeNull();
    expect(result.fittedLogLoss).toBeGreaterThan(result.currentLogLoss);
    expect(result.heldOutPredictions / predictions).toBeCloseTo(0.2, 2);
    // Not fitted a second time, and only to older reviews
    expect(fittedTo).toHaveLength(1);
    const newestKnown = Math.max(...fittedTo[0].flat().map((review) => review.ts));
    const unknown = reviews.flat().filter((review) => review.ts > newestKnown);
    expect(reviews.flat().length - fittedTo[0].flat().length).toEqual(unknown.length);
});

test("Can't compare weights without predictions", () => {
    expect(() => predictionLogLoss([[{ ts: 0, grade: 3 }]], FSRS7_DEFAULT_WEIGHTS, 0)).toThrow(
        "There are no predictions to calculate the log loss of",
    );
});

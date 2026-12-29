import { FSRS7Model } from "ts-fsrs/models/fsrs-7";

import {
    elapsedDays,
    LoggedReview,
    ReviewSequence,
} from "src/scheduling/algorithms/fsrs/fitting/review-log";

type Fsrs7Model = ReturnType<typeof FSRS7Model.create>;
export type Fsrs7MemoryState = ReturnType<Fsrs7Model["step"]>;

export interface RecalculatedMemoryState {
    // The review the memory state follows from, in the format of the card's schedule
    lastReview: string;
    memoryState: Fsrs7MemoryState;
}

// By card id
export type Fsrs7MemoryStates = ReadonlyMap<string, RecalculatedMemoryState>;

/**
 * Calculates the memory state after each review.
 */
export function replayReviews(
    model: Fsrs7Model,
    reviews: LoggedReview[],
): readonly Fsrs7MemoryState[] {
    return model.forward({
        history: reviews.map((review, i) => ({
            rating: review.grade,
            deltaT: i === 0 ? 0 : elapsedDays(reviews[i - 1], review),
        })),
    });
}

/**
 * Calculates the memory states of all cards whose complete review sequence is known. The states in the notes were
 * calculated with the weights in use at the time of the review, so they don't fit to different weights.
 */
export function recalculateMemoryStates(
    sequences: ReviewSequence[],
    weights: readonly number[],
): Fsrs7MemoryStates {
    const model: Fsrs7Model = FSRS7Model.create({ config: { weights: [...weights] } });
    const result: Map<string, RecalculatedMemoryState> = new Map();
    for (const { cardId, reviews, lastReview } of sequences) {
        // Only the latest sequence of a card counts
        result.delete(cardId);
        if (reviews.length === 0 || lastReview === null) continue;
        const memoryState: Fsrs7MemoryState = replayReviews(model, reviews)[reviews.length - 1];
        result.set(cardId, { lastReview, memoryState });
    }
    return result;
}

import { Grade } from "ts-fsrs";

import { CardReviewedPayload, HistoryEvent, ReviewResponseName } from "src/history/history-events";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface LoggedReview {
    // Milliseconds since the epoch
    ts: number;
    grade: Grade;
}

/**
 * All reviews of a card since it was new or was reset, i.e. since it had no memory. FSRS needs the complete sequence to
 * calculate a memory state.
 */
export interface ReviewSequence {
    cardId: string;
    reviews: LoggedReview[];
    // The last review as it is written in the card's FSRS schedule, null if that review was done with SM-2
    lastReview: string | null;
}

type CardReviewedEvent = HistoryEvent & CardReviewedPayload;

function toGrade(response: Exclude<ReviewResponseName, "reset">): Grade {
    switch (response) {
        case "again":
            return 1;
        case "hard":
            return 2;
        case "good":
            return 3;
        case "easy":
            return 4;
    }
}

/**
 * The reviews that changed a schedule: not undone (or redone afterwards), and not in cram mode.
 */
function countedReviews(events: HistoryEvent[]): CardReviewedEvent[] {
    const undone: Set<string> = new Set();
    for (const event of events) {
        if (event.type === "action_undone") undone.add(event.undoneEventId);
        if (event.type === "action_redone") undone.delete(event.redoneEventId);
    }
    return events.filter(
        (event): event is CardReviewedEvent =>
            event.type === "card_reviewed" && event.mode === "review" && !undone.has(event.id),
    );
}

/**
 * When the card was reviewed last according to the schedule in its note, null if it was never reviewed.
 */
function lastReviewInNote(review: CardReviewedEvent): number | null {
    if (review.scheduleBefore === null) return null;
    const { algorithm, scheduleData } = review.scheduleBefore;
    if (algorithm === SRAlgorithmType.SM_2_OSR) {
        return Date.parse(scheduleData.dueDate) - scheduleData.interval * DAY_MS;
    }
    const { lastReview } = scheduleData as { lastReview: string };
    return lastReview === "-" ? null : Date.parse(lastReview);
}

function fsrsLastReview(review: CardReviewedEvent): string | null {
    if (review.scheduleAfter === null) throw new Error(`Review ${review.id} has no schedule`);
    if (review.scheduleAfter.algorithm === SRAlgorithmType.SM_2_OSR) return null;
    return (review.scheduleAfter.scheduleData as { lastReview: string }).lastReview;
}

/**
 * Splits the reviews in the usage history into complete sequences, i.e. those that start with a new card or a reset.
 * Reviews of cards that are older than the history are left out, as their earlier reviews are unknown.
 *
 * @param {HistoryEvent[]} events - The usage history, sorted by time.
 * @returns {ReviewSequence[]} - The sequences. The latest sequence of a card comes last.
 */
export function completeReviewSequences(events: HistoryEvent[]): ReviewSequence[] {
    const sequences: ReviewSequence[] = [];
    const cards: Map<string, { sequence: ReviewSequence | null; previousTs: number }> = new Map();

    const startSequence = (cardId: string): ReviewSequence => {
        const sequence: ReviewSequence = { cardId, reviews: [], lastReview: null };
        sequences.push(sequence);
        return sequence;
    };

    for (const review of countedReviews(events)) {
        const card = cards.get(review.cardId);
        let sequence: ReviewSequence | null = card === undefined ? null : card.sequence;

        // Reviews are missing if the note knows a later one than the history, e.g. one from an older plugin version.
        // SM-2 schedules only have a date, so they can be up to a day off.
        const lastReview: number | null = lastReviewInNote(review);
        if (card !== undefined && lastReview !== null && lastReview > card.previousTs + DAY_MS) {
            sequence = null;
        }

        if (review.response === "reset") {
            sequence = startSequence(review.cardId);
        } else {
            if (sequence === null && review.isNew) sequence = startSequence(review.cardId);
            if (sequence !== null) {
                sequence.lastReview = fsrsLastReview(review);
                sequence.reviews.push({
                    // The event is recorded a moment after the review
                    ts: sequence.lastReview === null ? review.ts : Date.parse(sequence.lastReview),
                    grade: toGrade(review.response),
                });
            }
        }
        cards.set(review.cardId, { sequence, previousTs: review.ts });
    }
    return sequences;
}

/**
 * The number of reviews FSRS can predict (and learn from): all but the first one of each sequence.
 */
export function countPredictions(sequences: { reviews: LoggedReview[] }[]): number {
    return sequences.reduce((sum, { reviews }) => sum + Math.max(0, reviews.length - 1), 0);
}

export function elapsedDays(from: LoggedReview, to: LoggedReview): number {
    return (to.ts - from.ts) / DAY_MS;
}

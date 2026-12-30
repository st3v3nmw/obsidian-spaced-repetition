import { CardReviewedPayload, HistoryEvent } from "src/history/history-events";
import {
    completeReviewSequences,
    countPredictions,
} from "src/scheduling/algorithms/fsrs/fitting/review-log";

const START = Date.parse("2026-01-05T08:00:00Z");
const DAY_MS = 24 * 60 * 60 * 1000;

function fsrs7Schedule(lastReview: number) {
    return {
        algorithm: "FSRS-7",
        scheduleData: { lastReview: new Date(lastReview).toISOString() },
    } as unknown as CardReviewedPayload["scheduleAfter"];
}

function sm2Schedule(dueDate: string, interval: number) {
    return {
        algorithm: "SM-2-OSR",
        scheduleData: { dueDate, interval, ease: 250 },
    } as unknown as CardReviewedPayload["scheduleAfter"];
}

let eventCount = 0;
function event(day: number, payload: Record<string, unknown>): HistoryEvent {
    const ts = START + day * DAY_MS;
    return { v: 1, id: `e${eventCount++}`, ts, device: "d", ...payload } as unknown as HistoryEvent;
}

// By default: a review of card "a" that was reviewed the day before
function review(day: number, response: string, payload: Partial<CardReviewedPayload> = {}) {
    return event(day, {
        type: "card_reviewed",
        cardId: "a",
        mode: "review",
        response,
        isNew: false,
        scheduleBefore: fsrs7Schedule(START + (day - 1) * DAY_MS),
        scheduleAfter: fsrs7Schedule(START + day * DAY_MS),
        ...payload,
    });
}

const newCard: Partial<CardReviewedPayload> = { isNew: true, scheduleBefore: null };

function gradesOf(events: HistoryEvent[]) {
    return completeReviewSequences(events).map(({ reviews }) => reviews.map(({ grade }) => grade));
}

test("Reads the reviews of a card since it was new", () => {
    const sequences = completeReviewSequences([
        review(0, "again", newCard),
        review(1, "hard"),
        review(2, "good"),
        review(3, "easy"),
    ]);

    expect(sequences).toEqual([
        {
            cardId: "a",
            lastReview: "2026-01-08T08:00:00.000Z",
            reviews: [1, 2, 3, 4].map((grade, day) => ({ ts: START + day * DAY_MS, grade })),
        },
    ]);
    expect(countPredictions(sequences)).toEqual(3);
});

test("Leaves out cards that are older than the history, until they are reset", () => {
    expect(gradesOf([review(0, "good"), review(1, "good")])).toEqual([]);
    expect(gradesOf([review(0, "good"), review(1, "reset"), review(2, "hard")])).toEqual([[2]]);
});

test("Starts over after a reset", () => {
    const events = [review(0, "good", newCard), review(1, "reset"), review(2, "easy", newCard)];
    expect(gradesOf(events)).toEqual([[3], [4]]);
});

test("Ignores undone reviews, counts redone ones, and ignores cram mode", () => {
    const undone = review(1, "again");
    const redone = review(1, "hard");
    const undo = (e: HistoryEvent) => event(1, { type: "action_undone", undoneEventId: e.id });
    const redo = (e: HistoryEvent) => event(1, { type: "action_redone", redoneEventId: e.id });

    expect(
        gradesOf([
            review(0, "good", newCard),
            undone,
            undo(undone),
            redone,
            undo(redone),
            redo(redone),
            review(1.5, "again", { mode: "cram" }),
            review(2, "easy"),
        ]),
    ).toEqual([[3, 2, 4]]);
});

test("Ends a sequence when reviews are missing in the history", () => {
    // The note knows a review of day 9
    const events = [review(0, "good", newCard), review(1, "good"), review(10, "good")];
    expect(gradesOf(events)).toEqual([[3, 3]]);
});

test("Includes reviews that were done with SM-2", () => {
    const sequences = completeReviewSequences([
        review(0, "good", { ...newCard, scheduleAfter: sm2Schedule("2026-01-08", 3) }),
        review(3, "good", {
            scheduleBefore: sm2Schedule("2026-01-08", 3),
            scheduleAfter: sm2Schedule("2026-01-16", 8),
        }),
    ]);

    expect(sequences).toHaveLength(1);
    expect(sequences[0].reviews).toHaveLength(2);
    expect(sequences[0].lastReview).toBeNull();
});

test("Goes on after a reset card that has a schedule without a last review", () => {
    const resetSchedule = {
        algorithm: "FSRS-7",
        scheduleData: { lastReview: "-" },
    } as unknown as CardReviewedPayload["scheduleBefore"];
    const events = [
        review(0, "good", newCard),
        review(1, "reset"),
        review(2, "easy", { scheduleBefore: resetSchedule }),
    ];
    expect(gradesOf(events)).toEqual([[3], [4]]);
});

test("Throws for a review without a schedule", () => {
    const broken = review(0, "good", { ...newCard, scheduleAfter: null });
    expect(() => completeReviewSequences([broken])).toThrow(`Review ${broken.id} has no schedule`);
});

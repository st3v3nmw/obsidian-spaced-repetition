import moment from "moment";
import { State } from "ts-fsrs";
import { FSRS7_DEFAULT_WEIGHTS } from "ts-fsrs/models/fsrs-7";

import { DEFAULT_SETTINGS, upgradeSettings } from "src/data/settings";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { parseFsrs7Weights } from "src/scheduling/algorithms/fsrs/fsrs-schedulers";
import { RepItemScheduleInfoFsrs } from "src/scheduling/algorithms/fsrs/rep-item-schedule-info-fsrs";
import { RepItemScheduleInfoFsrs7 } from "src/scheduling/algorithms/fsrs/rep-item-schedule-info-fsrs7";
import { SrsAlgorithmFsrs } from "src/scheduling/algorithms/fsrs/sr-algorithm-fsrs";
import { OsrNoteGraph } from "src/scheduling/algorithms/osr/osr-note-graph";
import { RepItemScheduleInfoOsr } from "src/scheduling/algorithms/osr/rep-item-schedule-info-osr";
import { CardDueDateHistogram } from "src/scheduling/due-date-histogram";
import { CommentParser } from "src/utils/comment-parser";
import { setupStaticDateProvider20230906 } from "src/utils/dates";

beforeAll(() => {
    setupStaticDateProvider20230906();
});

test.each([1, 0, -0.01, 1.01, Number.NaN, Number.POSITIVE_INFINITY])(
    "Invalid stored retention %s falls back to the default before FSRS starts",
    (fsrsDesiredRetention) => {
        const settings = { ...DEFAULT_SETTINGS, fsrsDesiredRetention };
        upgradeSettings(settings);
        expect(settings.fsrsDesiredRetention).toBe(DEFAULT_SETTINGS.fsrsDesiredRetention);
        expect(() => new SrsAlgorithmFsrs(settings)).not.toThrow();
    },
);

test("creates short-term FSRS-7 schedules for new cards", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const result = algorithm.cardGetNewSchedule(
        ReviewResponse.Again,
        "note.md",
        new CardDueDateHistogram(),
    );

    expect(result).toBeInstanceOf(RepItemScheduleInfoFsrs7);
    expect(result.interval).toBeLessThan(1);
    expect(result.dueDateAsUnix).toBeGreaterThan(Date.parse("2023-09-06T00:00:00.000Z"));
});

// FSRS-7 results of ts-fsrs 6.0.0 with the default settings, "now" is 2023-09-06T00:00:00Z
test.each([
    [
        ReviewResponse.Again,
        "!fsrs7,2023-09-06T00:01:00.000Z,0.00069444,0.1104,0.08832,6.1686,1,1,0,0,2023-09-06T00:00:00.000Z",
    ],
    [
        ReviewResponse.Hard,
        "!fsrs7,2023-09-06T00:05:30.000Z,0.00381944,2.2395,1.7916,5.26127831,1,1,0,0,2023-09-06T00:00:00.000Z",
    ],
    [
        ReviewResponse.Good,
        "!fsrs7,2023-09-06T00:10:00.000Z,0.00694444,3.9221,3.13768,3.53072398,1,1,0,1,2023-09-06T00:00:00.000Z",
    ],
    [
        ReviewResponse.Easy,
        "!fsrs7,2023-10-29T20:52:05.937Z,53.86951316,11.7841,9.42728,1,2,1,0,0,2023-09-06T00:00:00.000Z",
    ],
])("new cards are scheduled with FSRS-7 (response %s)", (response, expected) => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const result = algorithm.cardGetNewSchedule(response, "note.md", new CardDueDateHistogram());

    expect(result.formatScheduleAsSRHtmlComment()).toEqual(expected);
});

test("FSRS-7 cards stay on FSRS-7, also after being written to and read from the note", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const learning = algorithm.cardGetNewSchedule(
        ReviewResponse.Good,
        "note.md",
        new CardDueDateHistogram(),
    );
    const parsed = CommentParser.parseScheduleSegment(
        learning.formatScheduleAsSRHtmlComment().slice(1),
    );
    expect(parsed).toBeInstanceOf(RepItemScheduleInfoFsrs7);

    const result = algorithm.cardCalcUpdatedSchedule(
        ReviewResponse.Good,
        parsed,
        new CardDueDateHistogram(),
    ) as RepItemScheduleInfoFsrs7;

    expect(result).toBeInstanceOf(RepItemScheduleInfoFsrs7);
    expect(result.state).toEqual(State.Review);
    expect(result.reps).toEqual(2);
    expect(result.interval).toBeGreaterThanOrEqual(1);
    expect(result.stabilityFast).toBeGreaterThan(0);
});

test("FSRS-6 cards that were reset before (state new) start over on FSRS-7", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const oldResetSchedule = CommentParser.parseScheduleSegment(
        "fsrs,2023-09-01T00:00:00.000Z,0,0,0,0,0,0,0,-",
    );
    expect(oldResetSchedule).toBeInstanceOf(RepItemScheduleInfoFsrs);

    const result = algorithm.cardCalcUpdatedSchedule(
        ReviewResponse.Good,
        oldResetSchedule,
        new CardDueDateHistogram(),
    );

    expect(result.formatScheduleAsSRHtmlComment()).toEqual(
        algorithm
            .cardGetNewSchedule(ReviewResponse.Good, "note.md", new CardDueDateHistogram())
            .formatScheduleAsSRHtmlComment(),
    );
});

test("FSRS-6 review cards stay on FSRS-6", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const fsrs6Schedule = CommentParser.parseScheduleSegment(
        "fsrs,2023-09-06T00:00:00.000Z,3,3.1,5,2,3,0,0,2023-09-03T00:00:00.000Z",
    );

    for (const response of [
        ReviewResponse.Again,
        ReviewResponse.Hard,
        ReviewResponse.Good,
        ReviewResponse.Easy,
    ]) {
        const result = algorithm.cardCalcUpdatedSchedule(
            response,
            fsrs6Schedule,
            new CardDueDateHistogram(),
        );
        expect(result).toBeInstanceOf(RepItemScheduleInfoFsrs);
        expect(result.formatScheduleAsSRHtmlComment()).toMatch(/^!fsrs,/);
    }
});

test("SM-2 schedules move to FSRS-7 on update", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const legacySchedule = RepItemScheduleInfoOsr.fromDueDateStr("2023-09-10", 4, 270);
    const result = algorithm.cardCalcUpdatedSchedule(
        ReviewResponse.Good,
        legacySchedule,
        new CardDueDateHistogram(),
    ) as RepItemScheduleInfoFsrs7;

    expect(result).toBeInstanceOf(RepItemScheduleInfoFsrs7);
    expect(result.interval).toBeGreaterThanOrEqual(1);
    expect(result.state).toEqual(State.Review);
    expect(result.reps).toEqual(3);
    expect(result.formatScheduleAsSRHtmlComment()).toMatch(/^!fsrs7,/);
});

test("Schedules of an unknown algorithm are rejected", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const unknown = { algorithmType: "SM-99" } as never;
    expect(() =>
        algorithm.cardCalcUpdatedSchedule(ReviewResponse.Good, unknown, new CardDueDateHistogram()),
    ).toThrow("Unsupported schedule for FSRS: SM-99");
});

test("SM-2 cards reviewed on their due date are predicted to be recalled with 90%", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    // Due today (2023-09-06), so the converted FSRS-7 state predicts 90% recall now
    const legacySchedule = RepItemScheduleInfoOsr.fromDueDateStr("2023-09-06", 12, 250);
    const converted = RepItemScheduleInfoFsrs7.fromSm2Schedule(
        legacySchedule,
        FSRS7_DEFAULT_WEIGHTS,
    );

    expect(algorithm.cardRecallProbability(converted)).toBeCloseTo(0.9, 6);
    // SM-2 schedules themselves have no prediction
    expect(algorithm.cardRecallProbability(legacySchedule)).toBeNull();
});

test("cardRecallProbability predicts the recall of FSRS-6 and FSRS-7 cards", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);

    // FSRS-6: the stability is the number of days until recall drops to 90%
    const fsrs6OnTime = CommentParser.parseScheduleSegment(
        "fsrs,2023-09-06T00:00:00.000Z,3,3,5,2,3,0,0,2023-09-03T00:00:00.000Z",
    );
    expect(algorithm.cardRecallProbability(fsrs6OnTime)).toBeCloseTo(0.9, 6);
    const fsrs6Overdue = CommentParser.parseScheduleSegment(
        "fsrs,2023-09-04T00:00:00.000Z,3,3,5,2,3,0,0,2023-09-01T00:00:00.000Z",
    );
    expect(algorithm.cardRecallProbability(fsrs6Overdue)).toBeLessThan(0.9);

    // FSRS-7: due when recall drops to the desired retention
    const fsrs7 = algorithm.cardCalcUpdatedSchedule(
        ReviewResponse.Good,
        algorithm.cardGetNewSchedule(ReviewResponse.Good, "note.md", new CardDueDateHistogram()),
        new CardDueDateHistogram(),
    ) as RepItemScheduleInfoFsrs7;
    const reviewedJustNow = algorithm.cardRecallProbability(fsrs7);
    expect(reviewedJustNow).toBeGreaterThan(0.99);
    const now = moment("2023-09-06T00:00:00.000Z");
    const fsrs7DueNow = new RepItemScheduleInfoFsrs7(
        now.clone(),
        fsrs7.interval,
        fsrs7.difficulty,
        fsrs7.stability,
        fsrs7.stabilityFast,
        fsrs7.state,
        fsrs7.reps,
        fsrs7.lapses,
        fsrs7.learningSteps,
        now.clone().subtract(fsrs7.interval * 24 * 60 * 60 * 1000, "ms"),
    );
    expect(algorithm.cardRecallProbability(fsrs7DueNow)).toBeCloseTo(
        DEFAULT_SETTINGS.fsrsDesiredRetention,
        6,
    );

    // New cards have no memory yet
    expect(algorithm.cardRecallProbability(algorithm.cardGetResetSchedule())).toBeNull();
    expect(
        algorithm.cardRecallProbability(
            CommentParser.parseScheduleSegment("fsrs,2023-09-01T00:00:00.000Z,0,0,0,0,0,0,0,-"),
        ),
    ).toBeNull();
});

test("reset schedule returns an immediate FSRS-7 reset state", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    const result = algorithm.cardGetResetSchedule() as RepItemScheduleInfoFsrs7;

    expect(result).toBeInstanceOf(RepItemScheduleInfoFsrs7);
    expect(result.interval).toEqual(0);
    expect(result.state).toEqual(State.New);
    expect(result.isDue()).toEqual(true);
    expect(result.formatScheduleAsSRHtmlComment()).toEqual(
        "!fsrs7,2023-09-06T00:00:00.000Z,0,0,0,0,0,0,0,0,-",
    );

    // The next review of a reset card is the first review of a new FSRS-7 card
    const reviewed = algorithm.cardCalcUpdatedSchedule(
        ReviewResponse.Good,
        result,
        new CardDueDateHistogram(),
    );
    expect(reviewed.formatScheduleAsSRHtmlComment()).toEqual(
        "!fsrs7,2023-09-06T00:10:00.000Z,0.00694444,3.9221,3.13768,3.53072398,1,1,0,1,2023-09-06T00:00:00.000Z",
    );
});

test("delegates note scheduling to OSR and keeps existing FSRS schedules in FSRS", () => {
    const algorithm = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
    algorithm.noteOnLoadedNote("note.md", null, 260);
    expect(algorithm.noteStats().getEaseByPath("note.md")).toEqual(260);

    const noteGraph = new OsrNoteGraph({
        getResolvedTargetLinksForNotePath: () => ({}),
    });
    expect(
        algorithm.noteCalcNewSchedule(
            "note.md",
            noteGraph,
            ReviewResponse.Good,
            new CardDueDateHistogram(),
        ),
    ).toBeInstanceOf(RepItemScheduleInfoOsr);
    expect(
        algorithm.noteCalcUpdatedSchedule(
            "note.md",
            RepItemScheduleInfoOsr.fromDueDateStr("2023-09-10", 4, 270),
            ReviewResponse.Good,
            new CardDueDateHistogram(),
        ),
    ).toBeInstanceOf(RepItemScheduleInfoOsr);

    const fsrsSchedule = new RepItemScheduleInfoFsrs(
        moment("2023-09-06T00:10:00.000Z"),
        0,
        5.5,
        0.4,
        State.Learning,
        1,
        0,
        1,
        null,
    );
    expect(
        algorithm.cardCalcUpdatedSchedule(
            ReviewResponse.Good,
            fsrsSchedule,
            new CardDueDateHistogram(),
        ),
    ).toBeInstanceOf(RepItemScheduleInfoFsrs);
});

test("CardDueDateHistogram setter updates the due-now count", () => {
    const histogram = new CardDueDateHistogram();
    histogram.set(CardDueDateHistogram.dueNowNDays, 2);
    expect(histogram.dueNotesCount).toEqual(2);
});

describe("Different FSRS-7 weights", () => {
    const WEIGHTS = FSRS7_DEFAULT_WEIGHTS.map((weight, i) => (i < 4 ? weight / 2 : weight));
    const memoryState = { stability: 2, stabilityFast: 1.5, difficulty: 6 };
    const schedule = CommentParser.parseScheduleSegment(
        "fsrs7,2023-09-06T00:00:00.000Z,3,3,2.4,5,2,3,0,0,2023-09-03T00:00:00.000Z",
    );
    const algorithm = () => {
        const result = new SrsAlgorithmFsrs(DEFAULT_SETTINGS);
        result.configure(
            { ...DEFAULT_SETTINGS, fsrs7Weights: WEIGHTS },
            new Map([["a", { lastReview: "2023-09-03T00:00:00.000Z", memoryState }]]),
        );
        return result;
    };

    test("are used for the next review", () => {
        const review = (a: SrsAlgorithmFsrs) =>
            a.cardGetNewSchedule(ReviewResponse.Easy, "", new CardDueDateHistogram());
        expect(review(algorithm()).interval).toBeLessThan(
            review(new SrsAlgorithmFsrs(DEFAULT_SETTINGS)).interval,
        );
    });

    test("come with recalculated memory states, everything else stays the same", () => {
        const updated = algorithm().cardUpdateMemoryState(schedule, "a");
        expect(updated).toMatchObject(memoryState);
        expect(updated.dueDate).toEqual(schedule.dueDate);
        expect(updated.interval).toEqual(schedule.interval);
        expect((updated as RepItemScheduleInfoFsrs7).lastReview).toEqual(
            (schedule as RepItemScheduleInfoFsrs7).lastReview,
        );
    });

    test("don't change the memory state of cards that were reviewed since, or are unknown", () => {
        const reviewed = CommentParser.parseScheduleSegment(
            "fsrs7,2023-09-08T00:00:00.000Z,3,3,2.4,5,2,4,0,0,2023-09-05T00:00:00.000Z",
        );
        expect(algorithm().cardUpdateMemoryState(reviewed, "a")).toBe(reviewed);
        expect(algorithm().cardUpdateMemoryState(schedule, "b")).toBe(schedule);
        expect(algorithm().cardUpdateMemoryState(schedule, null)).toBe(schedule);
    });

    test("must be valid", () => {
        const withWeights = (fsrs7Weights: number[]) =>
            new SrsAlgorithmFsrs({ ...DEFAULT_SETTINGS, fsrs7Weights });
        expect(() => withWeights([1, 2, 3])).toThrow();
        expect(() => withWeights(WEIGHTS.map(() => 1000))).toThrow();
    });
});

test("parseFsrs7Weights reads weights entered by the user", () => {
    expect(parseFsrs7Weights(FSRS7_DEFAULT_WEIGHTS.join(", "))).toEqual([...FSRS7_DEFAULT_WEIGHTS]);
    expect(parseFsrs7Weights("  ")).toBeNull();
    expect(() => parseFsrs7Weights("1, 2, 3")).toThrow("expected 34 numbers, got 3");
    expect(() => parseFsrs7Weights("1, two, 3")).toThrow('"two" is not a number');
    expect(() => parseFsrs7Weights("1,,3")).toThrow('"" is not a number');
    expect(() => parseFsrs7Weights(FSRS7_DEFAULT_WEIGHTS.map(() => 1000).join())).toThrow();
});

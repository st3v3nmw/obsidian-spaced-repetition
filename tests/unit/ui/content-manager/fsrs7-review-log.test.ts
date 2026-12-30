import { Grade } from "ts-fsrs";
import { FSRS7Model } from "ts-fsrs/models/fsrs-7";

import { CardReviewedPayload, HistoryEvent } from "src/history/history-events";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { SRAlgorithm } from "src/scheduling/algorithms/base/sr-algorithm";
import { FSRS7_WEIGHTS } from "src/scheduling/algorithms/fsrs/fsrs-schedulers";
import { ISerializedFSRS7ScheduleData } from "src/scheduling/algorithms/fsrs/serialized-schedule-data";
import { SrsAlgorithmFsrs } from "src/scheduling/algorithms/fsrs/sr-algorithm-fsrs";

import { Harness, ui } from "./content-manager-harness";

jest.mock("obsidian", () => ({
    ...jest.requireActual("../../__mocks__/obsidian.js"),
    Platform: { isMobile: false },
    PluginSettingTab: class {},
    Notice: class {
        constructor(message: string) {
            jest.requireActual("./content-manager-harness").notices.push(message);
        }
    },
}));
jest.mock("src/ui/obsidian-ui-components/modals/edit-modal", () => ({ FlashcardEditModal: {} }));
jest.mock("src/ui/obsidian-ui-components/modals/confirmation-modal", () => ({
    ConfirmationModal: class {},
}));
jest.mock(
    "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/card-info-notice",
    () => ({ __esModule: true, default: class {} }),
);
jest.mock("src/ui/obsidian-ui-components/content-container/deck-container/deck-container", () =>
    jest.requireActual("./content-manager-harness").deckContainerMock(),
);
jest.mock("src/ui/obsidian-ui-components/content-container/card-container/card-container", () =>
    jest.requireActual("./content-manager-harness").cardContainerMock(),
);
jest.mock("src/ui/review-queue-loader", () => ({ ReviewQueueLoader: class {} }));
jest.mock("src/ui/ui-manager", () => ({
    UIState: { Closed: 0, DeckList: 1, CardFront: 2, CardBack: 3, EditModal: 4 },
    UIManager: class {},
}));
jest.mock("src/main", () => ({ __esModule: true, default: class {} }));
jest.mock("src/utils/platform-detector", () => ({
    __esModule: true,
    default: () => ({ isMobile: false }),
}));

const { Again, Hard, Good, Easy } = ReviewResponse;
const GRADES: Record<string, Grade> = { again: 1, hard: 2, good: 3, easy: 4 };
const DAY_MS = 24 * 60 * 60 * 1000;

function countedReviews(events: HistoryEvent[]): (HistoryEvent & CardReviewedPayload)[] {
    const undone: Set<string> = new Set();
    for (const event of events) {
        if (event.type === "action_undone") undone.add(event.undoneEventId);
        if (event.type === "action_redone") undone.delete(event.redoneEventId);
    }
    return events.filter(
        (event): event is HistoryEvent & CardReviewedPayload =>
            event.type === "card_reviewed" && !undone.has(event.id),
    );
}

afterEach(() => {
    jest.useRealTimers();
});

// Fitting FSRS-7 to the usage history only uses the answers and their times. If those lead to the same memory states
// as the ones the plugin calculated, the history has everything that FSRS-7 needs.
test("The memory states of FSRS-7 can be recalculated from the answers and times in the history", async () => {
    (globalThis as unknown as { activeDocument: Document }).activeDocument = document;
    jest.useFakeTimers({ now: Date.parse("2026-01-05T08:00:00Z") });
    const wait = (ms: number) => jest.setSystemTime(Date.now() + ms);

    const h = new Harness("#flashcards Q1::A1");
    SRAlgorithm.instance = new SrsAlgorithmFsrs(h.settings);
    const answers: ReviewResponse[] = [Again, Good, Good, Hard, Easy, Again, Good];
    for (const [i, answer] of answers.entries()) {
        await h.open();
        expect(ui.screen).toEqual("Q1");
        // A wrong answer that is corrected, and an answer that is undone and redone
        await h.review(answer === Again ? Easy : Again);
        wait(1_000);
        await h.undo();
        wait(1_000);
        await h.review(answer);
        wait(1_000);
        await h.undo();
        wait(1_000);
        await h.redo();
        wait(i < 2 ? 15 * 60 * 1000 : 60 * DAY_MS);
    }

    const reviews = countedReviews(h.store.events);
    expect(reviews.map((review) => GRADES[review.response])).toEqual([1, 3, 3, 2, 4, 1, 3]);

    const states = FSRS7Model.create({ config: { weights: FSRS7_WEIGHTS } }).forward({
        history: reviews.map((review, i) => ({
            rating: GRADES[review.response],
            deltaT: i === 0 ? 0 : (review.ts - reviews[i - 1].ts) / DAY_MS,
        })),
    });
    reviews.forEach((review, i) => {
        const logged = review.scheduleAfter.scheduleData as ISerializedFSRS7ScheduleData;
        expect(logged.stability / states[i].stability).toBeCloseTo(1, 5);
        expect(logged.stabilityFast / states[i].stabilityFast).toBeCloseTo(1, 5);
        expect(logged.difficulty).toBeCloseTo(states[i].difficulty, 5);
    });
});

test.each([
    "fsrs,2023-09-05T00:00:00.000Z,2,2,5,2,1,0,0,-",
    "fsrs7,2023-09-05T00:00:00.000Z,2,2,1.6,5,2,1,0,0,-",
])("Reviews a card with no last review timestamp and logs unknown recall (%s)", async (segment) => {
    (globalThis as unknown as { activeDocument: Document }).activeDocument = document;
    jest.useFakeTimers({ now: Date.parse("2023-09-06T08:00:00Z") });
    const h = new Harness(`#flashcards Q1::A1 <!--SR:!${segment},id=original-->`);
    SRAlgorithm.instance = new SrsAlgorithmFsrs(h.settings);
    await h.open();
    expect(ui.screen).toBe("Q1");
    await h.review(Good);
    const reviews = countedReviews(h.store.events);
    expect(reviews).toHaveLength(1);
    expect(reviews[0].recallProbability).toBeNull();
    expect(h.file.content).toContain("2023-09-06T08:00:00.000Z,id=original");
    await h.undo();
    expect(h.file.content).toContain(segment + ",id=original");
});

import moment from "moment";

import { RepItemOrder } from "src/data/data-structures/deck/deck-tree-iterator";
import { CardReviewedPayload, HistoryEvent } from "src/history/history-events";
import { computeUsageStats, createDayKeyFunction } from "src/history/usage-stats";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { SRAlgorithm } from "src/scheduling/algorithms/base/sr-algorithm";
import { SrsAlgorithmFsrs } from "src/scheduling/algorithms/fsrs/sr-algorithm-fsrs";
import { FlashcardReviewMode } from "src/scheduling/flashcard-review-sequencer";
import * as dates from "src/utils/dates";
import { setupStaticDateProvider } from "src/utils/dates";

import { Harness, notices, ui } from "./content-manager-harness";

// Everything that draws is replaced, so that the real ContentManager, sequencer and note writing are tested together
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

const { Again, Hard, Good, Easy, Reset } = ReviewResponse;

function cards(count: number): string {
    return Array.from({ length: count }, (_, i) => `#flashcards Q${i + 1}::A${i + 1}`).join("\n");
}

function reviewEvents(h: Harness): HistoryEvent[] {
    return h.store.events.filter((event) => event.type === "card_reviewed");
}

beforeEach(() => {
    (globalThis as unknown as { activeDocument: Document }).activeDocument = document;
    setupStaticDateProvider("2023-09-06 12:00");
});

afterEach(() => {
    jest.restoreAllMocks();
});

describe("Order of the cards", () => {
    test("Several undos and redos walk back and forth through the same cards", async () => {
        const h = await new Harness(cards(5)).open();
        await h.review(Good, Good);
        await h.undo(2);
        await h.redo(2);
        expect(ui.shown).toEqual(["Q1", "Q2", "Q3", "Q2", "Q1", "Q2", "Q3"]);
    });

    test("In random order, the same next card is shown after undo and redo", async () => {
        for (let i = 0; i < 50; i++) {
            const h = await new Harness(cards(10), RepItemOrder.DueFirstRandom).open();
            await h.review(Good, Good);
            await h.undo(2);
            await h.redo(2);
            const [q1, q2, q3] = ui.shown;
            expect(ui.shown).toEqual([q1, q2, q3, q2, q1, q2, q3]);
        }
    });

    test("In random order, the same cards follow when they are answered differently", async () => {
        for (let i = 0; i < 50; i++) {
            const h = await new Harness(cards(10), RepItemOrder.DueFirstRandom).open();
            await h.review(Good, Good);
            await h.undo(2);
            await h.review(Hard, Easy);
            const [q1, q2, q3] = ui.shown;
            expect(ui.shown).toEqual([q1, q2, q3, q2, q1, q2, q3]);
        }
    });

    test("The cards after the undone ones keep their order", async () => {
        const h = await new Harness(cards(5)).open();
        await h.review(Good, Good);
        await h.undo(2);
        await h.review(Good, Good, Good, Good);
        expect(ui.shown.slice(4)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5"]);
    });

    test("Undo and redo work after the last card of the deck", async () => {
        const h = await new Harness(cards(2)).open();
        await h.review(Good, Good);
        const finished: string = h.file.content;
        await h.undo(2);
        await h.redo(2);
        expect(h.file.content).toEqual(finished);
        expect(ui.shown[ui.shown.length - 1]).toEqual("[deck list]");
    });
});

describe("What is restored", () => {
    test("A review is redone after undoing it from cram mode", async () => {
        const h = await new Harness(cards(3)).open();
        await h.review(Good);
        const reviewed: string = h.file.content;
        await h.showDecks();
        await h.changeMode(FlashcardReviewMode.Cram);
        await h.undo();
        expect(h.mode).toEqual(FlashcardReviewMode.Review);
        await h.redo();
        expect(h.file.content).toEqual(reviewed);
    });

    test("Redo restores the exact schedule of the original answer, also some time later", async () => {
        const h = new Harness(cards(3));
        SRAlgorithm.instance = new SrsAlgorithmFsrs(h.settings);
        const now = jest.spyOn(dates.globalDateProvider, "now", "get");
        now.mockReturnValue(moment("2023-09-06T12:00:00Z"));
        await h.open();
        await h.review(Easy);
        const reviewed: string = h.file.content;
        await h.undo();
        now.mockReturnValue(moment("2023-09-06T15:00:00Z"));
        await h.redo();
        expect(h.file.content).toEqual(reviewed);
    });

    test("A failed undo can be tried again, instead of undoing an older action", async () => {
        const h = await new Harness(cards(4)).open();
        await h.review(Good, Good);
        const reviewed: string = h.file.content;
        h.file.content = reviewed.replace("Q2::A2", "Q2::A2 edited");
        await expect(h.undo()).rejects.toThrow("changed in the note");
        expect(notices).toEqual([expect.stringMatching(/^Could not undo: .*changed in the note/)]);

        h.file.content = reviewed;
        await h.undo();
        expect(ui.screen).toEqual("Q2");
    });

    test("A failed redo says so, and can be tried again", async () => {
        const h = await new Harness(cards(4)).open();
        await h.review(Good, Good);
        await h.undo();
        const undone: string = h.file.content;
        h.file.content = undone.replace("Q2::A2", "Q2::A2 edited");
        await expect(h.redo()).rejects.toThrow("changed in the note");
        expect(notices[notices.length - 1]).toMatch(/^Could not redo: .*changed in the note/);

        h.file.content = undone;
        await h.redo();
        expect(ui.screen).toEqual("Q3");
    });

    test("A review that buried the siblings can be undone after the bury list was cleared", async () => {
        const h = await new Harness(
            "#flashcards ==aa== and ==bb==",
            RepItemOrder.DueFirstSequential,
            { burySiblingCards: true },
        ).open();
        await h.review(Good);
        h.postponed.clear(); // At the start of a new day
        await h.undo();
        expect(ui.screen).toMatch(/and bb/);
    });

    test("Ids that cards got since then are kept when undo goes back to an earlier queue", async () => {
        const h = await new Harness(cards(4)).open();
        await h.review(Good);
        await h.showDecks();
        await h.changeMode(FlashcardReviewMode.Cram);
        await h.startDeck();
        await h.review(Easy, Easy, Easy);
        const ids: RegExpMatchArray = h.file.content.match(/id=[a-z0-9]+/g);
        expect(ids).toHaveLength(4);

        await h.undo(4);
        await h.review(Good, Good, Good, Good);
        expect(h.file.content.match(/<!--SR:/g)).toHaveLength(4);
        expect(h.file.content.match(/id=[a-z0-9]+/g)).toEqual(ids);
    });
});

describe("Usage history", () => {
    test("A redone review counts once, an undone review doesn't count", async () => {
        const h = await new Harness(cards(3)).open();
        const countReviews = (): number =>
            computeUsageStats(h.store.events, createDayKeyFunction("00:00:00"), "2023-09-06").total
                .reviews;
        await h.review(Again);
        await h.undo();
        expect(countReviews()).toEqual(0);
        await h.redo();
        expect(countReviews()).toEqual(1);
        expect(reviewEvents(h)).toHaveLength(1);
    });

    test("Each answer is recorded under its own name", async () => {
        const h = await new Harness(cards(5)).open();
        await h.review(Again, Hard, Good, Easy, Reset);
        expect(reviewEvents(h)).toMatchObject(
            ["again", "hard", "good", "easy", "reset"].map((response) => ({ response })),
        );
    });

    test("If the history can't be written, the next answer still goes to the card on screen", async () => {
        const h = await new Harness(cards(4)).open();
        const append = jest
            .spyOn(h.store, "append")
            .mockRejectedValue(new Error("The disk is full"));
        await expect(h.review(Good)).rejects.toThrow("The disk is full");
        expect(ui.screen).toEqual("Q2");

        append.mockRestore();
        await h.review(Good);
        const lines: string[] = h.file.content.split("\n");
        expect(lines[lines.indexOf("#flashcards Q2::A2") + 1]).toMatch(/^<!--SR:!2023-09-/);
        expect(lines[lines.indexOf("#flashcards Q3::A3") + 1]).not.toMatch(/^<!--SR:!2023-09-/);
    });

    test("Answers given while the note is still being written are saved", async () => {
        const h = new Harness(cards(4));
        const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
        jest.spyOn(h.file, "read").mockImplementation(async () => {
            await sleep(5);
            return h.file.content;
        });
        jest.spyOn(h.file, "write").mockImplementation(async (content) => {
            await sleep(5);
            h.file.content = content;
        });

        const actions: Promise<unknown>[] = [h.open()];
        for (const front of ["Q1", "Q2", "Q3", "Q4"]) {
            while (ui.screen !== front) await sleep(1);
            actions.push(h.showAnswer(), h.review(Good));
        }
        await Promise.all(actions);

        expect(ui.screen).toEqual("[deck list]");
        const ids = reviewEvents(h).map((event) => (event as CardReviewedPayload).cardId);
        expect(new Set(ids).size).toEqual(4);
        expect(h.file.content).toEqual(
            ids
                .map((id, i) => `${cards(4).split("\n")[i]}\n<!--SR:!2023-09-09,3,250,id=${id}-->`)
                .join("\n"),
        );
    });

    test("Notes with Windows line breaks can be reviewed", async () => {
        const h = await new Harness(
            "#flashcards\r\n\r\nQ1\r\n?\r\nA1\r\n\r\nQ2\r\n?\r\nA2\r\n",
        ).open();
        expect(ui.screen).toEqual("Q1");
        await h.review(Good);
        expect(ui.screen).toEqual("Q2");
    });

    test("Showing a card whose line was extended in the note doesn't write into that line", async () => {
        const h = await new Harness(cards(3)).open();
        h.file.content = h.file.content.replace("Q2::A2", "Q2::A2 and more");
        await expect(h.review(Good)).rejects.toThrow("changed in the note");
        expect(h.file.content).toContain("Q2::A2 and more\n");
        expect(ui.screen).toEqual("Q2");
    });
});

test("An answer key pressed twice quickly only grades the visible card", async () => {
    const h = await new Harness(cards(4)).open();
    await Promise.all([h.review(Good), h.review(Good)]);
    expect(reviewEvents(h)).toHaveLength(1);
    expect(ui.screen).toEqual("Q2");
});

test("A second answer at the end of the deck cannot grade a skipped card after reload", async () => {
    const h = await new Harness(cards(2)).open();
    await h.skip();
    await h.showAnswer();
    await Promise.all([h.review(Good), h.review(Easy)]);
    expect(ui.shown).toEqual(["Q1", "Q2", "[deck list]"]);
    await h.review(Easy);
    expect(reviewEvents(h)).toHaveLength(1);
});

test("Failed undo and redo writes are actually retried on disk", async () => {
    const h = await new Harness(cards(3)).open();
    await h.review(Good, Good);
    const reviewed = h.file.content;
    const write = jest.spyOn(h.file, "write");
    write.mockRejectedValueOnce(new Error("disk full"));
    await expect(h.undo()).rejects.toThrow("disk full");
    expect(h.file.content).toBe(reviewed);
    await h.undo();
    const undone = h.file.content;
    expect(undone).not.toBe(reviewed);
    write.mockRejectedValueOnce(new Error("disk full"));
    await expect(h.redo()).rejects.toThrow("disk full");
    expect(h.file.content).toBe(undone);
    await h.redo();
    expect(h.file.content).toBe(reviewed);
});

test("Undo after a queue reload leaves external schedule changes intact", async () => {
    const h = await new Harness(cards(3)).open();
    await h.review(Good);
    await h.showDecks();
    const changed = h.file.content.replace(
        /<!--SR:![^,]+,[^,]+,[^,]+,id=/,
        "<!--SR:!2024-02-02,150,300,id=",
    );
    expect(changed).not.toBe(h.file.content);
    h.file.content = changed;
    await h.changeMode(FlashcardReviewMode.Cram);
    await expect(h.undo()).rejects.toThrow("changed in the note");
    expect(h.file.content).toBe(changed);
});

test("Undo retries a failed write of the sibling postponement list", async () => {
    const h = await new Harness("#flashcards ==aa== and ==bb==", RepItemOrder.DueFirstSequential, {
        burySiblingCards: true,
    }).open();
    await h.review(Good);
    const postponed = h.postponed.getTextHashes();
    expect(postponed).toHaveLength(1);
    const write = jest.spyOn(h.postponed, "write").mockRejectedValueOnce(new Error("disk full"));
    await expect(h.undo()).rejects.toThrow("disk full");
    expect(h.postponed.getTextHashes()).toEqual(postponed);
    await h.undo();
    expect(h.postponed.getTextHashes()).toEqual([]);
    expect(write).toHaveBeenCalledTimes(2);
    write.mockRejectedValueOnce(new Error("disk full"));
    await expect(h.redo()).rejects.toThrow("disk full");
    expect(h.postponed.getTextHashes()).toEqual([]);
    await h.redo();
    expect(h.postponed.getTextHashes()).toEqual(postponed);
});

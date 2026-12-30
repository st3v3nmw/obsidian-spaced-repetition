import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";

import { dialogs, Harness, notices, ui } from "./content-manager-harness";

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
jest.mock("src/ui/obsidian-ui-components/modals/edit-modal", () =>
    jest.requireActual("./content-manager-harness").editModalMock(),
);
jest.mock("src/ui/obsidian-ui-components/modals/confirmation-modal", () =>
    jest.requireActual("./content-manager-harness").confirmationModalMock(),
);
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

const { Good, Easy } = ReviewResponse;

const CARDS = "#flashcards Q1::A1\n#flashcards Q2::A2\n#flashcards Q3::A3";
const CHANGED =
    'Could not save: The text of a card in "note.md" changed in the note since it was loaded. Reopen the review to reload it.';

beforeAll(() => {
    (globalThis as unknown as { activeDocument: Document }).activeDocument = document;
});

function textOf(h: Harness): string[] {
    return h.file.content.split("\n").filter((line) => line !== "" && !line.startsWith("<!--"));
}

function recorded(h: Harness): string[] {
    return h.store.events
        .map((event) => event.type)
        .filter((type) => !["session_started", "card_shown", "answer_shown"].includes(type));
}

/** Lets everything run that doesn't wait for the user or the disk. */
function settle(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve));
}

/** Every write to the note takes a moment, like on a slow disk. */
function slowDown(h: Harness): void {
    const write = h.file.write.bind(h.file);
    jest.spyOn(h.file, "write").mockImplementation(async (content) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        await write(content);
    });
}

describe("When an answer can't be saved", () => {
    test("The user is told, and the card stays on screen without being recorded", async () => {
        const h = await new Harness(CARDS).open();
        h.file.content = h.file.content.replace("Q1::", "Q1 fixed::");
        const changed = h.file.content;
        await expect(h.review(Good)).rejects.toThrow("changed in the note");
        expect(notices).toEqual([CHANGED]);
        expect(ui.screen).toBe("Q1");
        expect(h.file.content).toBe(changed);
        expect(recorded(h)).toEqual([]);

        await h.skip();
        expect(ui.screen).toBe("Q2");
        await h.review(Good);
        expect(recorded(h)).toEqual(["card_skipped", "card_reviewed"]);
    });

    test("It can be answered again, and an undone action can still be redone", async () => {
        const h = await new Harness(CARDS).open();
        await h.review(Good);
        const reviewed = h.file.content;
        await h.undo();
        jest.spyOn(h.file, "write").mockRejectedValueOnce(new Error("disk full"));
        notices.length = 0;
        await expect(h.review(Easy)).rejects.toThrow("disk full");
        expect(notices).toEqual(["Could not save: disk full"]);
        await h.redo();
        expect(h.file.content).toBe(reviewed);
        await h.undo();
        await h.review(Easy);
        expect(ui.screen).toBe("Q2");
    });
});

describe("Editing and deleting", () => {
    test.each(["front", "back"])(
        "The card can be answered after its edit was cancelled (%s)",
        async (side) => {
            const h = await new Harness(CARDS).open();
            if (side === "back") await h.showAnswer();
            const editing = h.editCard();
            await settle();
            dialogs.cancel();
            await editing;
            await h.review(Good);
            expect(ui.screen).toBe("Q2");
            expect(recorded(h)).toEqual(["card_reviewed"]);
            expect(notices).toEqual([]);
        },
    );

    test("An edited card can be answered, and a deleted one is gone", async () => {
        const h = await new Harness(CARDS).open();
        const editing = h.editCard();
        await settle();
        dialogs.save("Q1 better::A1");
        await editing;
        await h.review(Good);
        await h.deleteCard();
        await dialogs.confirm();
        expect(textOf(h)).toEqual(["#flashcards Q1 better::A1", "#flashcards Q3::A3"]);
        expect(ui.screen).toBe("Q3");
        expect(recorded(h)).toEqual(["card_edited", "card_reviewed", "card_deleted"]);
    });

    test("An edit that can't be saved changes nothing", async () => {
        const h = await new Harness(CARDS).open();
        const editing = h.editCard();
        await settle();
        jest.spyOn(h.file, "write").mockRejectedValueOnce(new Error("disk full"));
        dialogs.save("Q1 better::A1");
        await expect(editing).rejects.toThrow("disk full");
        expect(notices).toEqual(["Could not save: disk full"]);
        await h.review(Good);
        expect(textOf(h)[0]).toBe("#flashcards Q1::A1");
        expect(recorded(h)).toEqual(["card_reviewed"]);
    });

    test("A card that can't be deleted isn't recorded as deleted", async () => {
        const h = await new Harness(CARDS).open();
        await h.deleteCard();
        h.file.content = h.file.content.replace("Q1::", "Q1 fixed::");
        await expect(dialogs.confirm()).rejects.toThrow("changed in the note");
        expect(notices).toEqual([CHANGED]);
        expect(textOf(h)).toHaveLength(3);
        expect(recorded(h)).toEqual([]);
    });

    test.each(["editCard", "deleteCard", "resetCard"] as const)(
        "%s pressed while the answer is still being saved doesn't affect the next card",
        async (action) => {
            const h = await new Harness(CARDS).open();
            slowDown(h);
            const answering = h.review(Good);
            await settle();
            expect(ui.screen).toBe("Q1");
            await Promise.all([answering, h[action]()]);
            expect(ui.screen).toBe("Q2");
            expect([dialogs.save, dialogs.confirm]).toEqual([null, null]);

            // On the card that is shown now, it works
            const pressed = h[action]();
            await settle();
            expect(dialogs.save ?? dialogs.confirm).not.toBeNull();
            dialogs.cancel?.();
            await pressed;
        },
    );

    test("What was entered for a card isn't saved to another one", async () => {
        const h = await new Harness(CARDS).open();
        const before = textOf(h);
        const editing = h.editCard();
        await settle();
        await h.deleteCard();
        await h.showDecks();
        await h.startDeck();
        dialogs.save("Q1 better::A1");
        await expect(editing).rejects.toThrow("Another card is shown by now.");
        await expect(dialogs.confirm()).rejects.toThrow("Another card is shown by now.");
        expect(textOf(h)).toEqual(before);
        expect(notices).toEqual(Array(2).fill("Could not save: Another card is shown by now."));
    });

    test("Undoing an answer to a deleted card explains why that isn't possible", async () => {
        const h = await new Harness("#flashcards ==aa== and ==bb==\n\n#flashcards Q::A").open();
        await h.review(Good);
        await h.deleteCard();
        await dialogs.confirm();
        await expect(h.undo()).rejects.toThrow("changed in the note");
        expect(notices).toEqual([CHANGED.replace("save", "undo")]);
    });
});

import { Card } from "src/data/data-structures/card/card";
import { generateCardId, isValidCardId } from "src/data/data-structures/card/card-id";
import { Question } from "src/data/data-structures/card/questions/question";
import { Deck } from "src/data/data-structures/deck/deck";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";
import { ensureCardId } from "src/history/ensure-card-id";
import { Note } from "src/note/note";
import { NoteFileLoader } from "src/note/note-file-loader";
import { NoteParser } from "src/note/note-parser";
import { RepItemScheduleInfoOsr } from "src/scheduling/algorithms/osr/rep-item-schedule-info-osr";
import { TextDirection } from "src/utils/strings";

import { UnitTestSRFile } from "./helpers/unit-test-file";
import { unitTestSetupStandardDataStoreAlgorithm } from "./helpers/unit-test-setup";

const parser: NoteParser = new NoteParser(DEFAULT_SETTINGS);
const noteFileLoader: NoteFileLoader = new NoteFileLoader(DEFAULT_SETTINGS);

beforeAll(() => {
    unitTestSetupStandardDataStoreAlgorithm(DEFAULT_SETTINGS);
});

describe("appendCardsToDeck", () => {
    test("Multiple questions, single card per question", async () => {
        const noteText: string = `#flashcards/test
Q1::A1
Q2::A2
Q3::A3
`;
        const file: UnitTestSRFile = new UnitTestSRFile(noteText);
        const folderTopicPath = TopicPath.emptyPath;
        const note: Note = await parser.parse(file, TextDirection.Ltr, folderTopicPath);
        const deck: Deck = Deck.emptyDeck;
        note.appendCardsToDeck(deck);
        const subdeck: Deck = deck.getDeck(new TopicPath(["flashcards", "test"]));
        expect(subdeck.newRepItems[0].front).toEqual("Q1");
        expect(subdeck.newRepItems[1].front).toEqual("Q2");
        expect(subdeck.newRepItems[2].front).toEqual("Q3");
        expect(subdeck.dueRepItems.length).toEqual(0);
    });

    test("Multiple questions, multiple cards per question", async () => {
        const noteText: string = `#flashcards/test
Q1:::A1
Q2:::A2
Q3:::A3
`;
        const file: UnitTestSRFile = new UnitTestSRFile(noteText);
        const folderTopicPath = TopicPath.emptyPath;
        const note: Note = await parser.parse(file, TextDirection.Ltr, folderTopicPath);
        const deck: Deck = Deck.emptyDeck;
        note.appendCardsToDeck(deck);
        const subdeck: Deck = deck.getDeck(new TopicPath(["flashcards", "test"]));
        expect(subdeck.newRepItems.length).toEqual(6);
        const frontList = subdeck.newRepItems.map((card) => card.front);

        expect(frontList).toEqual(["Q1", "A1", "Q2", "A2", "Q3", "A3"]);
        expect(subdeck.dueRepItems.length).toEqual(0);
    });
});

describe("writeNoteFile", () => {
    test("Multiple questions, some with too many schedule details", async () => {
        const originalText: string = `#flashcards/test
Q1::A1
#flashcards Q2::A2
<!--SR:!2023-09-02,4,270!2023-09-02,5,270-->
Q3:::A3
<!--SR:!2023-09-02,4,270!2023-09-02,5,270!2023-09-02,6,270!2023-09-02,7,270-->
`;
        const file: UnitTestSRFile = new UnitTestSRFile(originalText);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);

        await note.writeNoteFile(DEFAULT_SETTINGS);
        const updatedText: string = file.content;

        const expectedText: string = `#flashcards/test
Q1::A1
#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->
Q3:::A3
<!--SR:!2023-09-02,4,270!2023-09-02,5,270-->
`;
        expect(updatedText).toEqual(expectedText);
    });
});

describe("Scheduling comments in callouts", () => {
    const calloutSettings: SRSettings = {
        ...DEFAULT_SETTINGS,
        useCalloutsForSchedulingComments: true,
    };
    const callout: string = "> [!sr|card-metadata]\n> <!--SR:!2023-09-02,4,270-->";

    // The spaces within the callout differ between the first and later reviews, which isn't of interest here
    function normalizeCallouts(noteText: string): string {
        return noteText.replace(/(> \[!sr\|card-metadata\]) *(\r?\n)> +</g, "$1$2> <");
    }

    // Loads the note from its text (as is done after every change), and writes back a schedule for every card
    async function reviewAllCards(
        noteText: string,
        settings: SRSettings = calloutSettings,
        interval: number = 4,
    ): Promise<string> {
        const file: UnitTestSRFile = new UnitTestSRFile(noteText);
        const loader: NoteFileLoader = new NoteFileLoader(settings);
        const note: Note = await loader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        for (const question of note.questionList) {
            question.cards.forEach((card) => {
                card.scheduleInfo = RepItemScheduleInfoOsr.fromDueDateStr(
                    "2023-09-02",
                    interval,
                    270,
                );
            });
            question.hasChanged = true;
        }
        await note.writeNoteFile(settings);
        return normalizeCallouts(file.content);
    }

    test.each([
        ["text", "Q1::A1", "Text below"],
        ["a quote", "Q1::A1", "> Quote below"],
        ["a nested list item", "- Q1::A1", "    - Nested item"],
    ])("Adds a blank line between the callout and %s", async (_, card, textBelow) => {
        const result: string = await reviewAllCards(`#flashcards\n\n${card}\n${textBelow}\n`);
        expect(result).toEqual(`#flashcards\n\n${card}\n${callout}\n\n${textBelow}\n`);
    });

    test("Adds a blank line between consecutive cards", async () => {
        expect(await reviewAllCards("#flashcards\n\nQ1::A1\nQ2::A2")).toEqual(
            `#flashcards\n\nQ1::A1\n${callout}\n\nQ2::A2\n${callout}`,
        );
    });

    test("Adds a blank line before the end marker of a multiline card", async () => {
        const settings: SRSettings = { ...calloutSettings, multilineCardEndMarker: "+++" };
        const expected: string = `#flashcards\n\nQ1\n?\nA1\n\nA2\n${callout}\n\n+++\nText below`;

        const result: string = await reviewAllCards(
            "#flashcards\n\nQ1\n?\nA1\n\nA2\n+++\nText below",
            settings,
        );
        expect(result).toEqual(expected);
        expect(await reviewAllCards(result, settings)).toEqual(expected);
    });

    test("Adds the blank line to a note with Windows line endings", async () => {
        const result: string = await reviewAllCards("#flashcards\r\n\r\nQ1::A1\r\nText below\r\n");
        const expected: string = `#flashcards\n\nQ1::A1\n${callout}\n\nText below\n`;
        expect(result.replaceAll("\r\n", "\n")).toEqual(expected);
        expect((await reviewAllCards(result)).replaceAll("\r\n", "\n")).toEqual(expected);
    });

    test("Repairs a note written without the blank line", async () => {
        const result: string = await reviewAllCards(
            `#flashcards\n\nQ1::A1\n${callout}\nText below`,
        );
        expect(result).toEqual(`#flashcards\n\nQ1::A1\n${callout}\n\nText below`);
    });

    test("Reviewing a card again adds no further blank lines", async () => {
        let result: string = "#flashcards\n\nQ1::A1\nText below\nQ2\n?\nA2\n\nText below";
        for (let interval = 1; interval <= 4; interval++) {
            result = await reviewAllCards(result, calloutSettings, interval);
        }
        expect(result).toEqual(
            `#flashcards\n\nQ1::A1\n${callout}\n\nText below\nQ2\n?\nA2\n${callout}\n\nText below`,
        );
    });

    test("The same question can be written again without reloading the note", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile("#flashcards\n\nQ1::A1\nText below");
        const loader: NoteFileLoader = new NoteFileLoader(calloutSettings);
        const note: Note = await loader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        const question: Question = note.questionList[0];

        for (const interval of [1, 4]) {
            question.cards[0].scheduleInfo = RepItemScheduleInfoOsr.fromDueDateStr(
                "2023-09-02",
                interval,
                270,
            );
            await question.writeQuestion(calloutSettings);
        }
        expect(normalizeCallouts(file.content)).toEqual(
            `#flashcards\n\nQ1::A1\n${callout}\n\nText below`,
        );

        // The question is still identified in the same way once the note is loaded again
        const reloaded: Note = await loader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        expect(reloaded.questionList[0].questionText).toEqual(question.questionText);
        expect(reloaded.questionList[0].lineNo).toEqual(question.lineNo);
    });

    test.each([
        ["the card is at the end of the note", "Q1::A1", ""],
        ["the card is on the last line", "Q1::A1", "\n"],
        ["there already is a blank line", "Q1::A1", "\n\nText below"],
        ["there already is a line with only whitespace", "Q1::A1", "\n  \nText below"],
        ["the card is inside a quote", "> Q1::A1", "\n> More of the quote"],
    ])("Adds no blank line when %s", async (_, card, textBelow) => {
        const result: string = await reviewAllCards(`#flashcards\n\n${card}${textBelow}`);
        expect(result).toEqual(`#flashcards\n\n${card}\n${callout}${textBelow}`);
    });

    test("Adds no blank line when callouts are not used", async () => {
        const result: string = await reviewAllCards(
            "#flashcards\n\nQ1::A1\nText below",
            DEFAULT_SETTINGS,
        );
        expect(result).toEqual("#flashcards\n\nQ1::A1\n<!--SR:!2023-09-02,4,270-->\nText below");
    });
});

describe("Suspended cards", () => {
    const suspendedNoteText: string = `#flashcards/test
Q1::A1 <!--SR:!2023-09-02,4,270,suspended-->
Q2::A2
Q3:::A3 <!--SR:!2000-01-01,1,250,suspended!2023-09-02,5,270-->
`;

    test("Suspended cards are not appended to any deck", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(suspendedNoteText);
        const note: Note = await parser.parse(file, TextDirection.Ltr, TopicPath.emptyPath);

        expect(note.questionList[0].cards[0].isSuspended).toEqual(true);
        expect(note.questionList[1].cards[0].isSuspended).toEqual(false);
        expect(note.questionList[2].cards.map((card) => card.isSuspended)).toEqual([true, false]);

        const deck: Deck = new Deck("Root", null);
        note.appendCardsToDeck(deck);
        const subdeck: Deck = deck.getDeck(new TopicPath(["flashcards", "test"]));
        expect(subdeck.newRepItems.map((card) => card.front)).toEqual(["Q2"]);
        expect(subdeck.dueRepItems.map((card) => card.front)).toEqual(["A3"]);
    });

    test("Writing the note keeps the suspended flags", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(suspendedNoteText);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        note.questionList.forEach((question) => (question.hasChanged = true));

        await note.writeNoteFile({ ...DEFAULT_SETTINGS, cardCommentOnSameLine: true });
        expect(file.content).toEqual(suspendedNoteText);
    });

    test("unsuspendAllCards removes every suspended flag", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(suspendedNoteText);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);

        expect(note.unsuspendAllCards()).toEqual(2);
        expect(note.unsuspendAllCards()).toEqual(0);

        await note.writeNoteFile({ ...DEFAULT_SETTINGS, cardCommentOnSameLine: true });
        expect(file.content).toEqual(`#flashcards/test
Q1::A1 <!--SR:!2023-09-02,4,270-->
Q2::A2
Q3:::A3 <!--SR:!2000-01-01,1,250!2023-09-02,5,270-->
`);
    });

    test("Unsuspending a never reviewed card removes the scheduling comment", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(`#flashcards/test
Q1::A1 <!--SR:!2000-01-01,1,250,suspended-->
`);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);

        expect(note.unsuspendAllCards()).toEqual(1);
        await note.writeNoteFile({ ...DEFAULT_SETTINGS, cardCommentOnSameLine: true });
        expect(file.content).toEqual(`#flashcards/test
Q1::A1
`);
    });
});

describe("Card ids", () => {
    const noteTextWithIds: string = `#flashcards/test
Q1::A1 <!--SR:!2023-09-02,4,270,id=aaa111-->
Q2::A2
Q3:::A3 <!--SR:!2000-01-01,1,250,id=bbb222,suspended!2023-09-02,5,270-->
`;

    test("Card ids are read from the scheduling comment", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(noteTextWithIds);
        const note: Note = await parser.parse(file, TextDirection.Ltr, TopicPath.emptyPath);

        expect(note.questionList[0].cards[0].id).toEqual("aaa111");
        expect(note.questionList[1].cards[0].id).toBeNull();
        expect(note.questionList[2].cards.map((card) => card.id)).toEqual(["bbb222", null]);
    });

    test("Writing the note keeps the card ids", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(noteTextWithIds);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        note.questionList.forEach((question) => (question.hasChanged = true));

        await note.writeNoteFile({ ...DEFAULT_SETTINGS, cardCommentOnSameLine: true });
        expect(file.content).toEqual(noteTextWithIds);
    });

    test("ensureCardId stores a new id in the scheduling comment of a never reviewed card", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(`#flashcards/test
Q1::A1
Q2::A2 <!--SR:!2023-09-02,4,270-->
`);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        const card1: Card = note.questionList[0].cards[0];
        const card2: Card = note.questionList[1].cards[0];

        const id1: string = await ensureCardId(card1);
        const id2: string = await ensureCardId(card2);
        expect(id1).toMatch(/^[0-9a-z]{12}$/);
        expect(id2).toMatch(/^[0-9a-z]{12}$/);
        expect(id1).not.toEqual(id2);

        // Existing ids are kept
        expect(await ensureCardId(card1)).toEqual(id1);

        expect(file.content).toEqual(`#flashcards/test
Q1::A1
<!--SR:!2000-01-01,1,250,id=${id1}-->
Q2::A2
<!--SR:!2023-09-02,4,270,id=${id2}-->
`);

        // And read back on the next load
        const reloaded: Note = await noteFileLoader.load(
            file,
            TextDirection.Ltr,
            TopicPath.emptyPath,
        );
        expect(reloaded.questionList[0].cards[0].id).toEqual(id1);
        expect(reloaded.questionList[0].cards[0].isNew).toEqual(true);
        expect(reloaded.questionList[1].cards[0].id).toEqual(id2);
    });

    test.each(["Q1::A100", "Q1::A1"])(
        "Adding an id does not edit an earlier scheduled %s",
        async (earlier) => {
            const first = `#flashcards ${earlier}\r\n<!--SR:!2027-01-03,4,270,id=existing-->\r\n`;
            const file = new UnitTestSRFile(first + "#flashcards Q1::A1");
            const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
            const id = await ensureCardId(note.questionList[1].cards[0]);
            expect(file.content).toBe(
                first + `#flashcards Q1::A1\r\n<!--SR:!2000-01-01,1,250,id=${id}-->`,
            );
        },
    );

    test("Identical questions are updated in the requested order", async () => {
        const text = "#flashcards Q::A";
        const file = new UnitTestSRFile(text + "\n" + text);
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        const second = await ensureCardId(note.questionList[1].cards[0]);
        expect(file.content).toBe(`${text}\n${text}\n<!--SR:!2000-01-01,1,250,id=${second}-->`);
        const first = await ensureCardId(note.questionList[0].cards[0]);
        expect(file.content.match(/id=\w+/g)).toEqual(["id=" + first, "id=" + second]);
    });

    test("A new duplicate makes the target ambiguous", async () => {
        const text = "#flashcards Q::A";
        const file = new UnitTestSRFile(text);
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        file.content += "\n" + text;
        await expect(ensureCardId(note.questionList[0].cards[0])).rejects.toThrow(
            /changed in the note/,
        );
        expect(file.content).toBe(text + "\n" + text);
    });

    test("A failed id write can be retried", async () => {
        const file = new UnitTestSRFile("#flashcards Q::A");
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        const card = note.questionList[0].cards[0];
        jest.spyOn(file, "write").mockRejectedValueOnce(new Error("disk full"));
        await expect(ensureCardId(card)).rejects.toThrow("disk full");
        expect(card.id).toBeNull();
        const id = await ensureCardId(card);
        expect(file.content).toContain("id=" + id);
    });

    test("Folder decks keep a leading tag in the note", async () => {
        const file = new UnitTestSRFile("#important Paris::France", "Folder/note.md");
        const loader = new NoteFileLoader({ ...DEFAULT_SETTINGS, convertFoldersToDecks: true });
        const note = await loader.load(file, TextDirection.Ltr, new TopicPath(["Folder"]));
        expect(note.questionList[0].cards[0].front).toBe("Paris");
        expect(note.questionList[0].topicPathList.formatPsv()).toBe("#Folder");
        await ensureCardId(note.questionList[0].cards[0]);
        expect(file.content).toMatch(/^#important Paris::France\n<!--SR:/);
    });

    test("Copies within a note get their own id without changing the schedule", async () => {
        const text = "#flashcards Q::A <!--SR:!2023-09-02,4,270,id=shared-->";
        const file = new UnitTestSRFile(text + "\n" + text);
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        expect(note.questionList[0].cards[0].id).toBe("shared");
        const id = await ensureCardId(note.questionList[1].cards[0]);
        expect(id).not.toBe("shared");
        expect(file.content).toBe(
            text + `\n#flashcards Q::A\n<!--SR:!2023-09-02,4,270,id=${id}-->`,
        );
    });

    test.each([true, false])(
        "Copied ids across files are separated regardless of scan order (%s)",
        async (reverse) => {
            const loader = new NoteFileLoader(DEFAULT_SETTINGS, new Map());
            const text = "#flashcards Q::A <!--SR:!2023-09-02,4,270,id=shared";
            const first = new UnitTestSRFile(text + ",suspended-->", "a.md");
            const second = new UnitTestSRFile(text + "-->", "b.md");
            const load = (file: UnitTestSRFile) =>
                loader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
            const files = reverse ? [second, first] : [first, second];
            const notes = [await load(files[0]), await load(files[1])];
            expect(notes[files.indexOf(first)].questionList[0].cards[0].id).toBe("shared");
            expect(notes[files.indexOf(second)].questionList[0].cards[0].id).toBeNull();
            expect(second.content).toBe(text + "-->");
            const copy = await load(second);
            const id = await ensureCardId(copy.questionList[0].cards[0]);
            expect(id).not.toBe("shared");
            expect(second.content).toContain("id=" + id);
            expect((await load(first)).questionList[0].cards[0].id).toBe("shared");
        },
    );

    // Obsidian names a copy of "Biology.md" like the first one, macOS and iCloud like the others
    test.each(["Biology 1.md", "Biology copy.md", "Biology (conflict).md"])(
        "The original note keeps its ids, not its copy %s",
        async (copyPath) => {
            const loader = new NoteFileLoader(DEFAULT_SETTINGS, new Map());
            const text = "#flashcards Q::A <!--SR:!2023-09-02,4,270,id=original-->";
            const load = async (path: string) => {
                const file = new UnitTestSRFile(text, path);
                return await loader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
            };
            const [copy, original] = [await load(copyPath), await load("Biology.md")];
            expect(original.questionList[0].cards[0].id).toBe("original");
            expect(copy.questionList[0].cards[0].id).toBeNull();
        },
    );

    test.each([
        ["an HTML comment", "Q\n?\nA\n<!-- to do -->\nmore"],
        ["a code block that isn't closed", "Q\n?\n```\ncode"],
    ])("Tells why a card with %s can't be saved", async (_, card) => {
        const file = new UnitTestSRFile("#flashcards\n\n" + card, "n.md");
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        await expect(ensureCardId(note.questionList[0].cards[0])).rejects.toThrow(
            'A card in "n.md" can\'t be saved, because it contains an HTML comment',
        );
        expect(file.content).toBe("#flashcards\n\n" + card);
    });

    test("A note whose surplus schedules can't be removed is still loaded", async () => {
        const schedules = "<!--SR:!2023-09-02,4,270!2023-09-02,4,270-->";
        const text = `#flashcards\n\nQ1\n?\nA1\n<!-- to do -->\nmore\n${schedules}\n\nQ2::A2`;
        const file = new UnitTestSRFile(text);
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        const error = jest.spyOn(console, "error").mockImplementation(() => {});
        await note.saveChangesFromLoading(DEFAULT_SETTINGS);
        expect(error).toHaveBeenCalledTimes(1);
        error.mockRestore();
        expect(file.content).toBe(text);

        // The other cards of the note can be saved
        const id = await ensureCardId(note.questionList[1].cards[0]);
        note.questionList[1].hasChanged = true;
        await note.writeNoteFile(DEFAULT_SETTINGS);
        expect(file.content).toContain("Q2::A2\n<!--SR:!2000-01-01,1,250,id=" + id);
    });

    test("Surplus schedules are removed while loading", async () => {
        const file = new UnitTestSRFile(
            "#flashcards Q::A <!--SR:!2023-09-02,4,270!2023-09-02,5,270-->",
        );
        const note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        await note.saveChangesFromLoading(DEFAULT_SETTINGS);
        const saved = file.content;
        expect(saved).toBe("#flashcards Q::A\n<!--SR:!2023-09-02,4,270-->");
        const process = jest.spyOn(file, "process");
        await note.saveChangesFromLoading(DEFAULT_SETTINGS);
        expect(process).not.toHaveBeenCalled();
    });

    test("ensureCardId throws if the card's text changed in the note", async () => {
        const file: UnitTestSRFile = new UnitTestSRFile(`#flashcards/test
Q1::A1
`);
        const note: Note = await noteFileLoader.load(file, TextDirection.Ltr, TopicPath.emptyPath);
        file.content = `#flashcards/test
Q1::B1
`;
        await expect(ensureCardId(note.questionList[0].cards[0])).rejects.toThrow(
            /changed in the note/,
        );
        expect(note.questionList[0].cards[0].id).toBeNull();
    });
});

describe("generateCardId", () => {
    test("Generates distinct valid ids", () => {
        const ids: Set<string> = new Set();
        for (let i = 0; i < 1000; i++) {
            const id: string = generateCardId();
            expect(id).toMatch(/^[0-9a-z]{12}$/);
            expect(isValidCardId(id)).toEqual(true);
            ids.add(id);
        }
        expect(ids.size).toEqual(1000);
    });
});

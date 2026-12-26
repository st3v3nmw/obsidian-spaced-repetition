import { TFile, Vault } from "obsidian";

import { NoteDataFileModifier } from "src/data/data-store/notes-data-store/note-data-file-modifier";
import SRPlugin from "src/main";

interface FakeNote {
    text: string;
    frontmatter: Record<string, unknown>;
}

// Like Obsidian, the fake hands processFrontMatter an empty object for notes without frontmatter
function createModifier(notes: FakeNote[]): NoteDataFileModifier {
    const plugin = {
        app: {
            vault: {
                getMarkdownFiles: () => notes,
                process: async (note: FakeNote, fn: (data: string) => string) => {
                    note.text = fn(note.text);
                },
            },
            fileManager: {
                processFrontMatter: async (
                    note: FakeNote,
                    fn: (frontmatter: Record<string, unknown>) => void,
                ) => fn(note.frontmatter),
            },
        },
    };
    return new NoteDataFileModifier(plugin as unknown as SRPlugin);
}

async function removeTags(note: FakeNote, tags: string[]): Promise<FakeNote> {
    const vault = {
        process: async (_: TFile, fn: (data: string) => string) => (note.text = fn(note.text)),
    } as unknown as Vault;
    await createModifier([note]).removeTagsFromFile(vault, note as unknown as TFile, tags);
    return note;
}

const note = (text: string, frontmatter: Record<string, unknown> = {}): FakeNote => ({
    text,
    frontmatter,
});

describe("NoteDataFileModifier tag removal", () => {
    test("handles a note without frontmatter tags", async () => {
        const result = await removeTags(note("Text #review"), ["#review"]);
        expect(result.text).toEqual("Text ");
        expect(result.frontmatter).toEqual({});
    });

    test("removes only the tag and its subtags from the frontmatter", async () => {
        const result = await removeTags(
            note("", { tags: ["review", "#review/math", "reviewed", "review-later", 2024, null] }),
            ["#review"],
        );
        expect(result.frontmatter.tags).toEqual(["reviewed", "review-later", 2024, null]);
    });

    test("accepts a single string of tags in the frontmatter", async () => {
        const single = await removeTags(note("", { tags: "review" }), ["#review"]);
        expect(single.frontmatter.tags).toEqual([]);

        const several = await removeTags(note("", { tags: "keep, review" }), ["#review"]);
        expect(several.frontmatter.tags).toEqual(["keep"]);

        const unrelated = await removeTags(note("", { tags: "keep" }), ["#review"]);
        expect(unrelated.frontmatter.tags).toEqual("keep");
    });

    test("removes every occurrence in the text, but not tags that only start the same", async () => {
        const result = await removeTags(
            note("#review\nA #review, b #review/math/algebra\n#reviewed #review-later #review_2"),
            ["#review"],
        );
        expect(result.text).toEqual("\nA , b \n#reviewed #review-later #review_2");
    });

    test("removes subtags of a nested tag", async () => {
        const result = await removeTags(note("#flashcards #flashcards/math #flashcards/art"), [
            "#flashcards/math",
        ]);
        expect(result.text).toEqual("#flashcards  #flashcards/art");
    });

    test("leaves links, URLs, code and other frontmatter text alone", async () => {
        const text = [
            "---",
            "description: how to #review",
            "---",
            "[[Note#review]] [[#review]] https://example.com/#review",
            "`a #review b`",
            "```sh",
            "ls #review",
            "```",
        ].join("\n");
        const result = await removeTags(note(text), ["#review"]);
        expect(result.text).toEqual(text);
    });

    test("keeps code in a list item and removes the tag after it", async () => {
        const result = await removeTags(note("- ```\n  ls #review\n  ```\nlater #review"), [
            "#review",
        ]);
        expect(result.text).toEqual("- ```\n  ls #review\n  ```\nlater ");
    });

    test("does not take inline code at the start of a line for a code block", async () => {
        const result = await removeTags(note("```foo``` text\nlater #review"), ["#review"]);
        expect(result.text).toEqual("```foo``` text\nlater ");
    });

    test("ignores empty entries and does not reorder the settings array", async () => {
        const tags = ["#a", "#longer", ""];
        const result = await removeTags(note("#a #longer #b", { tags: ["b"] }), tags);
        expect(result.text).toEqual("  #b");
        expect(result.frontmatter.tags).toEqual(["b"]);
        expect(tags).toEqual(["#a", "#longer", ""]);
    });

    test("deleteAllSchedulingData gets through every note", async () => {
        const notes = [
            note("Q::A <!--SR:!2026-01-01,1,250-->\n#flashcards", { "sr-due": "2026-01-01" }),
            note("#review", { tags: ["review"], "sr-ease": 250 }),
        ];
        await createModifier(notes).deleteAllSchedulingData(true, ["#flashcards"], ["#review"]);
        expect(notes).toEqual([note("Q::A\n"), note("", { tags: [] })]);
    });
});

const COMMENT = "<!--SR:!2026-01-01,3,250-->";
const CALLOUT = "> [!sr|card-metadata]";

async function migrate(note: string): Promise<string> {
    let content = note;
    const vault = {
        process: (_: TFile, change: (data: string) => string) => {
            content = change(content);
            return Promise.resolve(content);
        },
    } as unknown as Vault;
    await new NoteDataFileModifier({} as SRPlugin).migrateCommentsToCalloutsInFile(
        {} as TFile,
        vault,
    );
    return content;
}

describe("migrating scheduling comments to callouts", () => {
    test("moves a comment on the line after a card into a callout", async () => {
        expect(await migrate(`Q::A\n${COMMENT}\n\nNext::Card\n`)).toBe(
            `Q::A\n${CALLOUT}\n> ${COMMENT}\n\nNext::Card\n`,
        );
    });

    test("keeps the card text of a same-line comment outside the callout", async () => {
        expect(await migrate(`Q::A ${COMMENT}\n`)).toBe(`Q::A\n${CALLOUT}\n> ${COMMENT}\n`);
    });

    test("keeps a block id on the card line", async () => {
        expect(await migrate(`Q::A ${COMMENT} ^blk1\n`)).toBe(
            `Q::A ^blk1\n${CALLOUT}\n> ${COMMENT}\n`,
        );
    });

    test("keeps the question of a multiline card with its answer", async () => {
        expect(await migrate(`Question\n?\nAnswer ${COMMENT}\n`)).toBe(
            `Question\n?\nAnswer\n${CALLOUT}\n> ${COMMENT}\n`,
        );
    });

    test.each(["> ", ">  "])("leaves a comment already in a callout (%j) alone", async (quote) => {
        const note = `Q::A\n${CALLOUT} \n${quote}${COMMENT}\n`;
        expect(await migrate(note)).toBe(note);
    });

    test("changes nothing the second time", async () => {
        const once = await migrate(`Q::A ${COMMENT}\n\nOther::Card\n${COMMENT}\n`);
        expect(await migrate(once)).toBe(once);
    });

    test("leaves a note without comments alone", async () => {
        expect(await migrate("Just a note.\n")).toBe("Just a note.\n");
    });
});

// @e2e vault=empty
// @e2e smoke
import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import {
    cancelModal,
    clickFileMenuItem,
    clickSettingButton,
    closeMenus,
    closeReview,
    confirmModal,
    knownBug,
    openDeck,
    openFileMenu,
    openSettingsTab,
    restartObsidian,
    reviewCards,
    reviewTree,
    waitForPluginReady,
    writeNote,
} from "../helpers";

const CARDS = [
    "Single question::Single answer",
    "Block question::Block answer ^blk1",
    "Multi line question\n?\nMulti line answer",
    "The ==first== and ==second== words",
].join("\n\n");
const CARD_COUNT = 5;

const FORMATS = {
    "line-after": { cardCommentOnSameLine: false, useCalloutsForSchedulingComments: false },
    "same-line": { cardCommentOnSameLine: true, useCalloutsForSchedulingComments: false },
    callout: { cardCommentOnSameLine: false, useCalloutsForSchedulingComments: true },
};
type Format = keyof typeof FORMATS;

const DATE = String.raw`\d{4}-\d{2}-\d{2}`;
const SR = String.raw`<!--SR:!${DATE},3,250-->`;
const CALLOUT = String.raw`\n> \[!sr\|card-metadata\]\s*\n>\s*`;

const read = (format: string) => obsidianPage.read(`Formats/${format}.md`);

async function reviewFormat(format: Format): Promise<string> {
    await closeReview();
    await restartObsidian(FORMATS[format]);
    await reviewTree();
    await openDeck(format);
    await reviewCards(CARD_COUNT, "good");
    // One comment per question. The cloze note holds two cards in one comment.
    await browser.waitUntil(
        async () => ((await read(format)).match(/<!--SR:/g) ?? []).length >= 4,
        {
            timeoutMsg: "the cards were not all scheduled",
        },
    );
    return read(format);
}

let calloutBefore = "";

const CARD_ITEM = "Delete scheduling data of cards in note";
const NOTE_ITEM = "Delete note scheduling data in note";

// A note with a card and a note schedule, to try each way of deleting on.
const SCRATCH = `---
sr-due: 2099-01-01
sr-interval: 5
sr-ease: 250
---
#review #flashcards/scratch

Scratch question::Scratch answer
<!--SR:!2099-01-01,5,250-->
`;

// The deck tag is in the frontmatter, where the plugin can find it to delete.
const TAGGED = `---
tags: [flashcards/scratch, other]
---

Scratch question::Scratch answer
<!--SR:!2099-01-01,5,250-->
`;

const hasCardSchedule = (text: string) => text.includes("<!--SR:");
const hasNoteSchedule = (text: string) => text.includes("sr-due");

async function useSettings(overrides: Record<string, unknown> = {}): Promise<void> {
    await closeReview();
    await restartObsidian({
        showDeleteButtonInFileMenu: true,
        deleteTagsOnSchedulingDataDeletion: false,
        ...overrides,
    });
}

async function deleteFromSettings(name: string): Promise<void> {
    await openSettingsTab();
    await clickSettingButton(name);
    await confirmModal();
}

async function scratch(path = "Scratch/Scratch.md"): Promise<string> {
    await writeNote(path, SCRATCH);
    return path;
}

const COMMENT = "<!--SR:!2099-01-01,5,250-->";

// Notes the file menu and settings tests work on. The "untouched" ones show what must be left alone.
const DELETE_FILES = {
    cards: "Delete/Cards.md",
    untouchedCards: "Delete/Untouched cards.md",
    note: "Delete/Scheduled note.md",
    untouchedNote: "Delete/Untouched note.md",
};

const cardsNote = (tag: string) =>
    `#flashcards/${tag}\n\nCard one::A\n${COMMENT}\n\nCard two::B\n${COMMENT}\n`;
const scheduledNote = (text: string) =>
    `---\nsr-due: 2099-01-01\nsr-interval: 5\nsr-ease: 250\n---\n#review\n\n${text}\n`;

describe("Scheduling storage", function () {
    before(async function () {
        await waitForPluginReady();
    });

    describe("comment formats", function () {
        before(async function () {
            // Once the other decks are scheduled, two decks with new cards keep the review on the deck tree.
            await writeNote("Formats/filler.md", "#flashcards/filler\n\nA ==filler== card\n");
            await writeNote("Formats/spare.md", "#flashcards/spare\n\nA ==spare== card\n");
            for (const format of Object.keys(FORMATS)) {
                await writeNote(`Formats/${format}.md`, `#flashcards/${format}\n\n${CARDS}\n`);
            }
        });

        it("writes the comment on the line after the card by default", async function () {
            const note = await reviewFormat("line-after");
            expect(note).toMatch(new RegExp(`Single answer\\n${SR}\\n`));
            expect(note).toMatch(new RegExp(`Block answer \\^blk1\\n${SR}\\n`));
            expect(note).toMatch(new RegExp(`Multi line answer\\n${SR}\\n`));
            // A cloze note keeps one entry per card in its single comment.
            expect(note).toMatch(
                new RegExp(`==second== words\\n${SR.replace("-->", "")}!${DATE},3,250-->\\n`),
            );
        });

        it("writes the comment on the same line when that setting is on", async function () {
            const note = await reviewFormat("same-line");
            expect(note).toMatch(new RegExp(`Single answer ${SR}\\n`));
            expect(note).toMatch(new RegExp(`Block answer ${SR} \\^blk1\\n`));
            expect(note).toMatch(new RegExp(`Multi line answer ${SR}\\n`));
        });

        it("writes the comment inside a callout when that setting is on", async function () {
            const note = await reviewFormat("callout");
            expect(note).toMatch(new RegExp(`Single answer${CALLOUT}${SR}`));
            expect(note).toMatch(new RegExp(`Multi line answer${CALLOUT}${SR}`));
        });

        it("reads the comments of every format back after a restart", async function () {
            await closeReview();
            await restartObsidian();
            const tree = await reviewTree();
            for (const format of Object.keys(FORMATS)) {
                expect(tree[format]).toEqual({
                    due: 0,
                    new: 0,
                    later: CARD_COUNT,
                    total: CARD_COUNT,
                });
            }
        });

        it("moves comments on the line after a card into callouts with the migrate button", async function () {
            calloutBefore = await read("callout");
            await closeReview();
            await openSettingsTab();
            await clickSettingButton("Migrate scheduling comments to sr metadata callout");
            await confirmModal();
            await browser.waitUntil(
                async () =>
                    new RegExp(`Single answer${CALLOUT}${SR}`).test(await read("line-after")),
                { timeoutMsg: "the comments were not migrated" },
            );
        });

        knownBug("migrating wraps comments that are already in a callout again", async function () {
            expect(await read("callout")).toBe(calloutBefore);
        });

        knownBug(
            "migrating a same-line comment moves the card text into the callout",
            async function () {
                const note = await read("same-line");
                expect(note).toContain("\nSingle question::Single answer\n");
                expect(note).not.toMatch(/^> .*Single question/m);
            },
        );
    });

    describe("deleting scheduling data", function () {
        before(async function () {
            // The settings window from the migrate test would cover the file menu.
            await restartObsidian();
            await writeNote(DELETE_FILES.cards, cardsNote("delete-cards"));
            await writeNote(DELETE_FILES.untouchedCards, cardsNote("untouched-cards"));
            await writeNote(DELETE_FILES.note, scheduledNote("A note with a schedule."));
            await writeNote(
                DELETE_FILES.untouchedNote,
                scheduledNote("Another note with a schedule."),
            );
        });

        it("keeps the delete items out of the file menu until the setting is on", async function () {
            const items = await openFileMenu(DELETE_FILES.cards);
            expect(items).not.toContain(CARD_ITEM);
            expect(items).not.toContain(NOTE_ITEM);
            await closeMenus();

            await useSettings();
            const shown = await openFileMenu(DELETE_FILES.cards);
            expect(shown).toEqual(expect.arrayContaining([CARD_ITEM, NOTE_ITEM]));
            await closeMenus();
        });

        it("deletes the scheduling data of the cards in one note", async function () {
            const before = await obsidianPage.read(DELETE_FILES.untouchedCards);
            expect(hasCardSchedule(await obsidianPage.read(DELETE_FILES.cards))).toBe(true);
            await clickFileMenuItem(DELETE_FILES.cards, CARD_ITEM);
            await confirmModal();
            await browser.waitUntil(
                async () => !hasCardSchedule(await obsidianPage.read(DELETE_FILES.cards)),
                { timeoutMsg: "the card schedules were not deleted" },
            );
            // The tag stays, and other notes are untouched.
            expect(await obsidianPage.read(DELETE_FILES.cards)).toContain(
                "#flashcards/delete-cards",
            );
            expect(await obsidianPage.read(DELETE_FILES.untouchedCards)).toBe(before);
        });

        it("deletes the schedule of one note and keeps its tag", async function () {
            expect(hasNoteSchedule(await obsidianPage.read(DELETE_FILES.note))).toBe(true);
            await clickFileMenuItem(DELETE_FILES.note, NOTE_ITEM);
            await confirmModal();
            await browser.waitUntil(
                async () => !hasNoteSchedule(await obsidianPage.read(DELETE_FILES.note)),
                { timeoutMsg: "the note schedule was not deleted" },
            );
            expect(await obsidianPage.read(DELETE_FILES.note)).toContain("#review");
            expect(hasNoteSchedule(await obsidianPage.read(DELETE_FILES.untouchedNote))).toBe(true);
        });

        it("also deletes the deck tags when that setting is on", async function () {
            await useSettings({ deleteTagsOnSchedulingDataDeletion: true });
            const path = "Scratch/Tagged.md";
            await writeNote(path, TAGGED);
            await clickFileMenuItem(path, CARD_ITEM);
            await confirmModal();
            await browser.waitUntil(async () => !hasCardSchedule(await obsidianPage.read(path)), {
                timeoutMsg: "the card schedule was not deleted",
            });
            const note = await obsidianPage.read(path);
            expect(note).not.toContain("flashcards/scratch");
            expect(note).toContain("other");
            expect(note).toContain("Scratch question::Scratch answer");
        });

        knownBug("deleting tags fails for a note with inline tags only", async function () {
            await useSettings({ deleteTagsOnSchedulingDataDeletion: true });
            const path = await scratch();
            await clickFileMenuItem(path, CARD_ITEM);
            // The plugin throws before it closes the modal, so it stays open.
            await confirmModal(false);
            try {
                await browser.waitUntil(
                    async () => !hasCardSchedule(await obsidianPage.read(path)),
                );
                await browser.pause(500);
                expect(await obsidianPage.read(path)).not.toContain("#flashcards/scratch");
            } finally {
                await cancelModal();
            }
        });

        it("deletes only card schedules from the settings button for cards", async function () {
            await useSettings();
            const path = await scratch();
            await deleteFromSettings("Delete Scheduling Data in Cards");
            await browser.waitUntil(async () => !hasCardSchedule(await obsidianPage.read(path)), {
                timeoutMsg: "the card schedule was not deleted",
            });
            expect(hasNoteSchedule(await obsidianPage.read(path))).toBe(true);
            // It reaches every note, not just the open one.
            expect(hasCardSchedule(await obsidianPage.read(DELETE_FILES.untouchedCards))).toBe(
                false,
            );
        });

        it("deletes only note schedules from the settings button for notes", async function () {
            const path = await scratch();
            await deleteFromSettings("Delete Scheduling Data in Notes");
            await browser.waitUntil(async () => !hasNoteSchedule(await obsidianPage.read(path)), {
                timeoutMsg: "the note schedule was not deleted",
            });
            expect(hasCardSchedule(await obsidianPage.read(path))).toBe(true);
            expect(hasNoteSchedule(await obsidianPage.read(DELETE_FILES.untouchedNote))).toBe(
                false,
            );
        });

        it("deletes both from the settings button for everything", async function () {
            const path = await scratch();
            await deleteFromSettings("Delete Scheduling Data");
            await browser.waitUntil(
                async () => {
                    const note = await obsidianPage.read(path);
                    return !hasCardSchedule(note) && !hasNoteSchedule(note);
                },
                { timeoutMsg: "the schedules were not deleted" },
            );
        });
    });
});

import { $, browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../../capture";
import { NOTES } from "../../fixtures";
import {
    isoDate,
    noteStatusBarText,
    PLUGIN_ID,
    startFlashcardReview,
    waitForPluginReady,
} from "../../helpers";

type QueueEntry = { section: string; note: string; indicator: string };

async function readQueue(): Promise<QueueEntry[]> {
    return browser.execute(() =>
        [...document.querySelectorAll(".sr-note-review-page .nav-file")].map((file) => {
            const row = file.querySelector(".sr-file");
            const section = file.closest(".sr-folder--schedule");
            return {
                section:
                    section?.querySelector(":scope > .tree-item-self")?.textContent?.trim() ?? "",
                note: file.querySelector(".nav-file-title-content")?.textContent?.trim() ?? "",
                indicator: [...(row?.classList ?? [])].find((c) => c.startsWith("sr-file--")) ?? "",
            };
        }),
    );
}

function queueDate(offsetDays: number): string {
    const [year, month, day] = isoDate(offsetDays).split("-").map(Number);
    const monthName = new Date(year, month - 1, day).toLocaleString("en-US", { month: "short" });
    return `${monthName} ${String(day).padStart(2, "0")} ${year}`;
}

describe("Note review", function () {
    before(async function () {
        await waitForPluginReady();
        // The queue fills only after a sync, which starting a review triggers.
        await startFlashcardReview();
        await browser.keys("Escape");
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();
        await browser.waitUntil(async () => (await readQueue()).length > 0, {
            timeoutMsg: "the note review queue stayed empty",
        });
        await capture("notes/queue", {
            selector: ".sr-note-review-page",
            state: { queue: await readQueue() },
        });
        await capture("notes/status-bar", { selector: ".status-bar" });
    });

    it("sorts tagged notes into new, overdue, due today and due later", async function () {
        const queue = await readQueue();
        const find = (title: string) => queue.find((entry) => entry.note === title);

        expect(find("Home Network Basics")).toMatchObject({
            section: "New",
            indicator: "sr-file--new",
        });
        expect(find("Old Reading List")).toMatchObject({
            section: "New",
            indicator: "sr-file--new",
        });
        expect(find("How Tides Work")).toMatchObject({
            section: queueDate(-3),
            indicator: "sr-file--due-over",
        });
        expect(find("Sourdough Starter Basics")).toMatchObject({
            section: "Today",
            indicator: "sr-file--due-today",
        });
        expect(find("Introduction to Public-Key Cryptography")).toMatchObject({
            section: queueDate(5),
            indicator: "sr-file--due-none",
        });
    });

    it("keeps notes with another tag out of the queue", async function () {
        const titles = (await readQueue()).map((entry) => entry.note);
        expect(titles).not.toContain("Notes on Urban Beekeeping");
        expect(titles).not.toContain("Project Ideas");
    });

    it("counts overdue and due-today notes in the status bar", async function () {
        expect(await noteStatusBarText()).toBe("2 note(s) due");
    });

    it("pushes a note's due date out when it is reviewed", async function () {
        await obsidianPage.openFile(NOTES.dueToday.path);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-good`);

        await browser.waitUntil(
            async () => {
                const text = await obsidianPage.read(NOTES.dueToday.path);
                return (text.match(/sr-due: (\S+)/)?.[1] ?? "") > isoDate(0);
            },
            { timeoutMsg: "the reviewed note was not rescheduled" },
        );
        const text = await obsidianPage.read(NOTES.dueToday.path);
        expect(Number(text.match(/sr-interval: (\d+)/)?.[1])).toBeGreaterThan(
            NOTES.dueToday.interval,
        );
    });

    it("schedules a new note when it is reviewed", async function () {
        await obsidianPage.openFile(NOTES.newlyTagged);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-good`);

        await browser.waitUntil(
            async () => (await obsidianPage.read(NOTES.newlyTagged)).includes("sr-due"),
            { timeoutMsg: "the new note got no scheduling frontmatter" },
        );
    });
});

import { $, browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../../capture";
import { NOTES } from "../../fixtures";
import {
    closeReview,
    isoDate,
    noteStatusBarText,
    PLUGIN_ID,
    restartObsidian,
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

function frontmatter(text: string): { due: string; interval: number; ease: number } {
    return {
        due: text.match(/sr-due: (\S+)/)?.[1] ?? "",
        interval: Number(text.match(/sr-interval: (\d+)/)?.[1]),
        ease: Number(text.match(/sr-ease: (\d+)/)?.[1]),
    };
}

function queueDate(offsetDays: number): string {
    const [year, month, day] = isoDate(offsetDays).split("-").map(Number);
    const monthName = new Date(year, month - 1, day).toLocaleString("en-US", { month: "short" });
    return `${monthName} ${String(day).padStart(2, "0")} ${year}`;
}

// Tagged notes in the vault: two new, one overdue, one due today, one due later.
const EXPECTED_NOTES = 5;

describe("Note review", function () {
    before(async function () {
        await waitForPluginReady();
        // The queue fills only after a sync, which starting a review triggers.
        await startFlashcardReview();
        await closeReview();
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();
        await browser.waitUntil(async () => (await readQueue()).length >= EXPECTED_NOTES, {
            timeoutMsg: "the note review queue never listed every note",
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

    it("writes the new schedule into the frontmatter when a note is rated Good", async function () {
        const before = await obsidianPage.read(NOTES.dueToday.path);
        await obsidianPage.openFile(NOTES.dueToday.path);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-good`);

        await browser.waitUntil(
            async () => frontmatter(await obsidianPage.read(NOTES.dueToday.path)).due > isoDate(0),
            { timeoutMsg: "the reviewed note was not rescheduled" },
        );
        const after = await obsidianPage.read(NOTES.dueToday.path);
        const meta = frontmatter(after);
        expect(meta.interval).toBeGreaterThan(NOTES.dueToday.interval);
        expect(meta.due).toBe(isoDate(meta.interval));
        expect(meta.ease).toBe(NOTES.dueToday.ease);
        // Only the three fields change.
        expect(after.replace(/---\n[\s\S]*?\n---/, "")).toBe(
            before.replace(/---\n[\s\S]*?\n---/, ""),
        );
    });

    it("lowers the ease for Hard and raises it for Easy", async function () {
        await obsidianPage.openFile(NOTES.overdue.path);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-hard`);
        await obsidianPage.openFile(NOTES.dueLater.path);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-easy`);

        await browser.waitUntil(
            async () =>
                frontmatter(await obsidianPage.read(NOTES.overdue.path)).ease !==
                    NOTES.overdue.ease &&
                frontmatter(await obsidianPage.read(NOTES.dueLater.path)).ease !==
                    NOTES.dueLater.ease,
            { timeoutMsg: "Hard and Easy did not change the ease" },
        );
        // Hard takes 20 off the ease and Easy adds 20.
        expect(frontmatter(await obsidianPage.read(NOTES.overdue.path)).ease).toBe(
            NOTES.overdue.ease - 20,
        );
        expect(frontmatter(await obsidianPage.read(NOTES.dueLater.path)).ease).toBe(
            NOTES.dueLater.ease + 20,
        );
    });

    it("schedules a new note when it is reviewed", async function () {
        await obsidianPage.openFile(NOTES.newlyTagged);
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-note-review-good`);

        await browser.waitUntil(
            async () => (await obsidianPage.read(NOTES.newlyTagged)).includes("sr-due"),
            { timeoutMsg: "the new note got no scheduling frontmatter" },
        );
        const text = await obsidianPage.read(NOTES.newlyTagged);
        const meta = frontmatter(text);
        // The first Good review of a new note: 3 days at the default ease.
        expect(meta).toEqual({ due: isoDate(3), interval: 3, ease: 250 });
        expect(text).toContain("#review");
    });

    it("keeps the schedules and the queue after Obsidian restarts", async function () {
        await restartObsidian();
        await startFlashcardReview();
        await closeReview();
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();
        await browser.waitUntil(async () => (await readQueue()).length >= EXPECTED_NOTES, {
            timeoutMsg: "the queue never listed every note after the restart",
        });

        const queue = await readQueue();
        const find = (title: string) => queue.find((entry) => entry.note === title);
        expect(find("Home Network Basics")?.section).not.toBe("New");
        expect(find("Sourdough Starter Basics")?.section).not.toBe("Today");
        expect(find("Old Reading List")?.section).toBe("New");
        // The overdue and due-today notes were both reviewed.
        expect(await noteStatusBarText()).toBe("0 note(s) due");
    });
});

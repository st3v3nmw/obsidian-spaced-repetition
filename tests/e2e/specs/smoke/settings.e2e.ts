import { browser, expect } from "@wdio/globals";

import {
    closeReview,
    isMobileRun,
    openSettingsTab,
    readDataJson,
    restartObsidian,
    startFlashcardReview,
    waitForPluginReady,
} from "../../helpers";

async function toggle(label: string): Promise<void> {
    await browser.execute((text) => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const item = [...root.querySelectorAll(".setting-item")].find(
            (e) => e.querySelector(".setting-item-name")?.textContent?.trim() === text,
        );
        const checkbox = item?.querySelector<HTMLElement>(".checkbox-container");
        if (!checkbox) throw new Error(`toggle "${text}" not found`);
        checkbox.click();
    }, label);
}

const itemShown = async (type: "card-review" | "note-review") =>
    browser.execute((kind) => {
        const item = document.querySelector<HTMLElement>(
            `.status-bar-item.plugin-obsidian-spaced-repetition.${kind}`,
        );
        return !!item && item.offsetParent !== null;
    }, type);

// The items stay hidden until the first sync, which starting a review triggers.
async function syncOnce(): Promise<void> {
    await startFlashcardReview();
    await closeReview();
}

describe("Settings", function () {
    before(async function () {
        await waitForPluginReady();
        await syncOnce();
        await openSettingsTab();
    });

    it("lists the setting groups", async function () {
        const headings = await browser.execute(() =>
            [
                ...(window as any).app.setting.activeTab.containerEl.querySelectorAll(
                    ".setting-item-heading .setting-item-name",
                ),
            ].map((e) => e.textContent?.trim()),
        );
        for (const heading of [
            "Flashcard Review",
            "Notes Review Queue",
            "Algorithm",
            "Status Bar",
            "Storage of Scheduling Data",
            "Delete Scheduling Data",
            "Reset settings",
        ]) {
            expect(headings).toContain(heading);
        }
    });

    it("applies a setting straight away and writes it to data.json", async function () {
        // Obsidian mobile has no status bar, so there the check is the written setting only.
        if (!isMobileRun()) {
            await browser.waitUntil(() => itemShown("card-review"), {
                timeoutMsg: "the card status bar item never showed",
            });
        }

        await toggle("Show card status bar item");

        if (!isMobileRun()) {
            await browser.waitUntil(async () => !(await itemShown("card-review")), {
                timeoutMsg: "the card status bar item stayed visible",
            });
        }
        await browser.waitUntil(
            async () => (await readDataJson()).settings.showCardStatusBarItem === false,
            { timeoutMsg: "the setting was not written to data.json" },
        );
        // The neighbouring toggles are untouched.
        const settings = (await readDataJson()).settings;
        expect(settings.showNoteStatusBarItem).toBe(true);
        expect(settings.showStatusBar).toBe(true);
    });

    it("keeps the setting after Obsidian restarts", async function () {
        await restartObsidian();
        expect((await readDataJson()).settings.showCardStatusBarItem).toBe(false);
        if (isMobileRun()) return;
        await syncOnce();
        expect(await itemShown("card-review")).toBe(false);
        expect(await itemShown("note-review")).toBe(true);
    });
});

// @e2e smoke
import { browser, expect } from "@wdio/globals";

import { capture } from "../capture";
import { NOTES, STATISTICS } from "../fixtures";
import { openSettingsTab, waitForPluginReady } from "../helpers";

describe("Statistics", function () {
    let text: string;

    before(async function () {
        await waitForPluginReady();
        await openSettingsTab();
        await browser.execute(() => {
            const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
            const row = [...root.querySelectorAll(".setting-item")].find((e) =>
                e.textContent?.includes("Statistics"),
            );
            row?.querySelector("button")?.click();
        });
        await browser.waitUntil(
            async () =>
                (text = await browser.execute(
                    () =>
                        (window as any).app.setting.activeTab.containerEl
                            .querySelector(".sr-statistics-page")
                            ?.textContent?.replace(/\s+/g, " ") ?? "",
                )).includes(NOTES.dueLater.path.replace(/\.md$/, "")),
            { timeoutMsg: "statistics page did not render" },
        );
        await capture("statistics/page", { state: { text } });
    });

    it("reports totals for the cards in the vault", function () {
        expect(text).toContain(`Total cards: ${STATISTICS.totalCards}`);
        expect(text).toContain(`Average interval: ${STATISTICS.averageInterval}`);
        expect(text).toContain(`Longest interval: ${STATISTICS.longestInterval}`);
        expect(text).toContain(`Average ease: ${STATISTICS.averageEase}`);
    });

    it("lists the scheduled notes with their ease", function () {
        for (const note of [NOTES.overdue, NOTES.dueToday, NOTES.dueLater]) {
            expect(text).toContain(`${note.path.replace(/\.md$/, "")}${note.ease}`);
        }
    });

    it("draws the charts", async function () {
        const canvases = await browser.execute(
            () =>
                (window as any).app.setting.activeTab.containerEl.querySelectorAll(
                    ".sr-statistics-page canvas",
                ).length,
        );
        expect(canvases).toBeGreaterThan(0);
    });
});

// @e2e smoke
import { browser, expect } from "@wdio/globals";

import { capture } from "../capture";
import { NOTES, STATISTICS } from "../fixtures";
import { isoDate, openSettingsTab, waitForPluginReady, writeNote } from "../helpers";

// Opens the statistics page from the settings tab and returns its text once it has rendered.
async function statisticsText(waitFor: string): Promise<string> {
    await openSettingsTab();
    await browser.execute(() => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const row = [...root.querySelectorAll(".setting-item")].find((e) =>
            e.textContent?.includes("Statistics"),
        );
        row?.querySelector("button")?.click();
    });
    let text = "";
    await browser.waitUntil(
        async () =>
            (text = await browser.execute(
                () =>
                    (window as any).app.setting.activeTab.containerEl
                        .querySelector(".sr-statistics-page")
                        ?.textContent?.replace(/\s+/g, " ") ?? "",
            )).includes(waitFor),
        { timeoutMsg: "statistics page did not render" },
    );
    return text;
}

const number = (text: string, pattern: RegExp) => Number(text.match(pattern)?.[1]);

describe("Statistics", function () {
    let baseline: string;

    before(async function () {
        await waitForPluginReady();
        baseline = await statisticsText(NOTES.dueLater.path.replace(/\.md$/, ""));
        await capture("statistics/page", { state: { text: baseline } });
    });

    describe("of the vault as it starts", function () {
        it("reports totals for the cards in the vault", function () {
            expect(baseline).toContain(`Total cards: ${STATISTICS.totalCards}`);
            expect(baseline).toContain(`Average interval: ${STATISTICS.averageInterval}`);
            expect(baseline).toContain(`Longest interval: ${STATISTICS.longestInterval}`);
            expect(baseline).toContain(`Average ease: ${STATISTICS.averageEase}`);
        });

        it("lists the scheduled notes with their ease", function () {
            for (const note of [NOTES.overdue, NOTES.dueToday, NOTES.dueLater]) {
                expect(baseline).toContain(`${note.path.replace(/\.md$/, "")}${note.ease}`);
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

        it("offers the four periods for the charts", async function () {
            const options = await browser.execute(() =>
                [
                    ...(window as any).app.setting.activeTab.containerEl.querySelectorAll(
                        "#sr-chart-period option",
                    ),
                ].map((o) => o.textContent),
            );
            expect(options).toEqual(["Month", "Quarter", "Year", "Lifetime"]);
        });
    });

    describe("after notes are added", function () {
        let updated: string;

        // 30 cards, each scheduled 5 days out with a 5 day interval, and one note with a high ease.
        before(async function () {
            const cards = Array.from(
                { length: 30 },
                (_, i) => `Bulk question ${i}::Bulk answer ${i}\n<!--SR:!${isoDate(5)},5,250-->`,
            ).join("\n\n");
            await writeNote("Statistics/Bulk.md", `#flashcards/bulk\n\n${cards}\n`);
            await writeNote(
                "Statistics/Easy note.md",
                `---\nsr-due: ${isoDate(9)}\nsr-interval: 9\nsr-ease: 310\n---\n#review\n\nAn easy note.\n`,
            );
            updated = await statisticsText("Statistics/Easy note");
        });

        it("counts the cards of a note added later", function () {
            expect(number(updated, /Total cards: (\d+)/)).toBe(
                number(baseline, /Total cards: (\d+)/) + 30,
            );
        });

        it("pulls the average interval toward the new cards", function () {
            // The new cards have an interval of 5 days, well under the average.
            expect(number(updated, /Average interval: ([\d.]+)/)).toBeLessThan(
                number(baseline, /Average interval: ([\d.]+)/),
            );
        });

        it("raises the forecast with the cards that are coming due", function () {
            expect(number(updated, /Average: ([\d.]+) reviews\/day/)).toBeGreaterThan(
                number(baseline, /Average: ([\d.]+) reviews\/day/),
            );
        });

        it("lists a newly scheduled note with its ease", function () {
            expect(baseline).not.toContain("Statistics/Easy note");
            expect(updated).toContain("Statistics/Easy note310");
        });
    });
});

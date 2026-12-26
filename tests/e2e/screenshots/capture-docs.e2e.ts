import { $, $$, browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";
import { obsidianPage } from "wdio-obsidian-service";

import {
    clickVisible,
    closeMenus,
    closeReview,
    openDeck,
    openSettingsTab,
    PLUGIN_ID,
    seedRandom,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

const ASSETS_DIR = path.resolve("docs/assets/desktop");

type Theme = "light" | "dark";

async function setTheme(theme: Theme): Promise<void> {
    const obsidianTheme = theme === "dark" ? "obsidian" : "moonstone";
    const expectedClass = theme === "dark" ? "theme-dark" : "theme-light";

    await browser.execute((target: string) => {
        const app = (window as any).app;
        if (typeof app.changeTheme === "function") {
            app.changeTheme(target);
        } else if (typeof app.setTheme === "function") {
            app.setTheme(target);
        }
    }, obsidianTheme);

    await browser.waitUntil(
        async () =>
            browser.execute((cls: string) => document.body.classList.contains(cls), expectedClass),
        { timeoutMsg: `theme did not switch to ${theme}` },
    );
}

async function prepareForScreenshot(keepFocus = false): Promise<void> {
    await browser.execute(async (preserve: boolean) => {
        if (!document.getElementById("docs-screenshot-freeze")) {
            const style = document.createElement("style");
            style.id = "docs-screenshot-freeze";
            style.textContent =
                "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; } :focus, :focus-visible { outline: none !important; box-shadow: none !important; }";
            document.head.appendChild(style);
        }
        if (!preserve) {
            (document.activeElement as HTMLElement | null)?.blur();
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
    }, keepFocus);
}

async function saveElement(selector: string, filename: string, keepFocus = false): Promise<void> {
    await prepareForScreenshot(keepFocus);
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
    for (const element of await $$(selector)) {
        if (await element.isDisplayed()) {
            await element.saveScreenshot(path.join(ASSETS_DIR, filename));
            return;
        }
    }
    throw new Error(`No visible element matched "${selector}" for ${filename}`);
}

async function saveFullWindow(filename: string): Promise<void> {
    await prepareForScreenshot();
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
    await browser.saveScreenshot(path.join(ASSETS_DIR, filename));
}

async function captureInBothThemes(baseName: string, selector?: string): Promise<void> {
    for (const theme of ["light", "dark"] as const) {
        await setTheme(theme);
        const filename = `${baseName}-${theme}.png`;
        if (selector) {
            await saveElement(selector, filename);
        } else {
            await saveFullWindow(filename);
        }
    }
}

describe("Documentation screenshots", () => {
    before(async () => {
        await waitForPluginReady();
        await seedRandom();
        await browser.execute(() => {
            const ws = (window as any).app.workspace;
            ws.leftSplit?.setSize?.(185);
            ws.rightSplit?.setSize?.(275);
        });
    });

    it("captures workspace overview", async () => {
        await obsidianPage.openFile("Flashcards/Geography/Africa.md");
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () =>
                        !!document.querySelector(
                            ".status-bar-item.plugin-obsidian-spaced-repetition.card-review",
                        ),
                ),
            { timeoutMsg: "status bar did not finish rendering" },
        );
        await captureInBothThemes("workspace-overview");
    });

    it("captures deck list and flashcard views", async () => {
        await browser.execute((id: string) => {
            const settings = (window as any).app.plugins.plugins[id].dataManager.settingsManager
                .settings;
            settings.flashcardWidthPercentage = 80;
            settings.flashcardHeightPercentage = 68;
        }, PLUGIN_ID);

        await startFlashcardReview();
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () => document.querySelectorAll(".sr-tree-row:not(.sr-header-row)").length > 0,
                ),
            { timeoutMsg: "deck list did not render" },
        );
        await captureInBothThemes("deck-list", ".sr-view");

        await openDeck("africa");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-context")].some(
                        (e) => e.offsetParent !== null && (e.textContent?.trim().length ?? 0) > 0,
                    ),
                ),
            { timeoutMsg: "card context did not render" },
        );
        await captureInBothThemes("flashcard-context", ".sr-view");

        await showAnswer();
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-again-button")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "rating buttons did not render" },
        );
        await captureInBothThemes("flashcard-qa", ".sr-view");
        await closeReview();

        await startFlashcardReview();
        await openDeck("cloze");
        await captureInBothThemes("flashcard-cloze", ".sr-view");
        await closeReview();

        await startFlashcardReview();
        await openDeck("multiple-choice");
        await clickVisible(".sr-multiple-choice-option");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-multiple-choice-correct")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "multiple choice answer state did not render" },
        );
        await captureInBothThemes("flashcard-multiple-choice", ".sr-view");
        await closeReview();

        await startFlashcardReview();
        await openDeck("cloze-math");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-content mjx-container")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "math cloze formula did not render" },
        );
        await captureInBothThemes("flashcard-cloze-math", ".sr-view");
        await closeReview();

        await browser.execute((id: string) => {
            (window as any).app.plugins.plugins[
                id
            ].dataManager.settingsManager.settings.convertClozePatternsToInputs = true;
        }, PLUGIN_ID);
        await startFlashcardReview();
        await openDeck("cloze");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".cloze-input")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "cloze input field did not render" },
        );
        await captureInBothThemes("flashcard-cloze-input", ".sr-view");
        await closeReview();
        await browser.execute((id: string) => {
            (window as any).app.plugins.plugins[
                id
            ].dataManager.settingsManager.settings.convertClozePatternsToInputs = false;
        }, PLUGIN_ID);

        await startFlashcardReview();
        await openDeck("africa");
        await clickVisible(".sr-edit-button");
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-edit-modal")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "edit card modal did not open" },
        );
        await captureInBothThemes("flashcard-edit-modal", ".sr-edit-modal");
        await clickVisible(".sr-cancel-button");
        await closeReview();

        await startFlashcardReview("cram");
        await openDeck("africa");
        await showAnswer();
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-response.is-cram")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "cram mode buttons did not render" },
        );
        await captureInBothThemes("flashcard-cram", ".sr-view");
        await closeReview();
    });

    it("captures notes review queue and rating menu", async () => {
        await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-open-review-queue-view`);
        await $(".sr-note-review-page").waitForExist();

        await captureInBothThemes("note-review-queue", ".sr-note-review-page");

        await browser.execute(() => (window as any).app.vault.setConfig("nativeMenus", false));
        for (const theme of ["light", "dark"] as const) {
            await setTheme(theme);
            await clickVisible(".sr-note-review-page .sr-review-context-btn");
            await browser.waitUntil(
                async () =>
                    browser.execute(() =>
                        [...document.querySelectorAll<HTMLElement>(".menu")].some(
                            (e) => e.offsetParent !== null,
                        ),
                    ),
                { timeoutMsg: "note rating menu did not open" },
            );
            await saveElement(".menu", `note-review-menu-${theme}.png`, true);
            await closeMenus();
        }
    });

    it("captures statistics charts and notes table", async () => {
        const mainHandle = await browser.getWindowHandle();

        for (const theme of ["light", "dark"] as const) {
            await browser.switchToWindow(mainHandle);
            await setTheme(theme);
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
                    browser.execute(() => {
                        const page = (
                            window as any
                        ).app.setting.activeTab.containerEl.querySelector(".sr-statistics-page");
                        return (
                            !!page &&
                            page.querySelectorAll("canvas").length >= 4 &&
                            page.textContent?.includes("How Tides Work")
                        );
                    }),
                { timeoutMsg: "statistics page did not finish rendering" },
            );

            await browser.pause(400);

            const handles = await browser.getWindowHandles();
            let settingsHandle = mainHandle;
            for (const handle of handles) {
                await browser.switchToWindow(handle);
                const hasStats = await browser.execute(
                    () => !!document.querySelector(".sr-statistics-page"),
                );
                if (hasStats) {
                    settingsHandle = handle;
                    break;
                }
            }

            await browser.switchToWindow(settingsHandle);
            await browser.execute(() => {
                const page = document.querySelector<HTMLElement>(".sr-statistics-page");
                if (page) page.scrollTop = 0;
                const tab = page?.closest<HTMLElement>(".vertical-tab-content");
                if (tab) tab.scrollTop = 0;
            });
            await saveElement(".vertical-tab-content", `statistics-forecast-${theme}.png`);

            await browser.execute(() => {
                const groups = document.querySelectorAll<HTMLElement>(
                    ".sr-statistics-page .setting-group",
                );
                groups[1]?.scrollIntoView({ block: "start" });
            });
            await saveElement(".vertical-tab-content", `statistics-intervals-${theme}.png`);

            await browser.execute(() => {
                const groups = document.querySelectorAll<HTMLElement>(
                    ".sr-statistics-page .setting-group",
                );
                groups[3]?.scrollIntoView({ block: "start" });
            });
            await saveElement(".vertical-tab-content", `statistics-card-types-${theme}.png`);

            await browser.execute(() => {
                const groups = document.querySelectorAll<HTMLElement>(
                    ".sr-statistics-page .setting-group",
                );
                const last = groups[groups.length - 1];
                last?.scrollIntoView({ block: "end" });
            });
            await saveElement(".vertical-tab-content", `statistics-notes-${theme}.png`);

            await browser.switchToWindow(mainHandle);
            await browser.execute(() => (window as any).app.setting.close());
        }
    });
});

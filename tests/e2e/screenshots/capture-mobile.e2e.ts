import { $$, browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";

import {
    closeReview,
    openDeck,
    seedRandom,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

const MOBILE_ASSETS_DIR = path.resolve("docs/assets/mobile");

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

async function prepareForScreenshot(): Promise<void> {
    await browser.execute(async () => {
        if (!document.getElementById("docs-screenshot-freeze")) {
            const style = document.createElement("style");
            style.id = "docs-screenshot-freeze";
            style.textContent =
                "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; } :focus, :focus-visible { outline: none !important; box-shadow: none !important; }";
            document.head.appendChild(style);
        }
        (document.activeElement as HTMLElement | null)?.blur();
        await new Promise((resolve) => setTimeout(resolve, 300));
    });
}

async function saveElement(selector: string, filename: string): Promise<void> {
    await prepareForScreenshot();
    fs.mkdirSync(MOBILE_ASSETS_DIR, { recursive: true });
    for (const element of await $$(selector)) {
        if (await element.isDisplayed()) {
            await element.saveScreenshot(path.join(MOBILE_ASSETS_DIR, filename));
            return;
        }
    }
    throw new Error(`No visible element matched "${selector}" for ${filename}`);
}

describe("Mobile documentation screenshots", () => {
    before(async () => {
        await waitForPluginReady();
        await seedRandom();
    });

    it("captures mobile card review view", async () => {
        await startFlashcardReview();
        await openDeck("africa");
        await showAnswer();
        await browser.waitUntil(
            async () =>
                browser.execute(() =>
                    [...document.querySelectorAll<HTMLElement>(".sr-again-button")].some(
                        (e) => e.offsetParent !== null,
                    ),
                ),
            { timeoutMsg: "mobile rating buttons did not render" },
        );

        for (const theme of ["light", "dark"] as const) {
            await setTheme(theme);
            await saveElement(".sr-view", `flashcard-qa-${theme}.png`);
        }

        await closeReview();
    });
});

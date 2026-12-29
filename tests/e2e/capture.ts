import { $$, browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";

import { cardStatusBarText, noteStatusBarText } from "./helpers";

export interface CaptureOptions {
    /** Element to screenshot and read text from. Without it only state is saved. */
    selector?: string;
    /** Extra structured state to compare, such as the deck tree. */
    state?: Record<string, unknown>;
}

// Saves `<E2E_CAPTURE_DIR>/<name>.json` and `.png` (under `mobile/` on mobile, without the image) for the compare runner. Does nothing in normal runs.
export async function capture(name: string, options: CaptureOptions = {}): Promise<void> {
    const dir = process.env.E2E_CAPTURE_DIR;
    if (!dir) return;

    await freezeAnimations();
    const mobile = await browser.execute(() => document.body.classList.contains("is-mobile"));
    const file = path.resolve(dir, mobile ? "mobile" : "", name);
    fs.mkdirSync(path.dirname(file), { recursive: true });

    const text = options.selector
        ? await browser.execute(
              (selector) =>
                  [...document.querySelectorAll<HTMLElement>(selector)]
                      .find((e) => e.offsetParent !== null)
                      ?.innerText.replace(/[ \t]+/g, " ")
                      .trim() ?? null,
              options.selector,
          )
        : null;
    const state = {
        text,
        statusBar: { cards: await cardStatusBarText(), notes: await noteStatusBarText() },
        ...options.state,
    };
    fs.writeFileSync(`${file}.json`, JSON.stringify(state, null, 2));

    if (options.selector) {
        await waitUntilStill(options.selector);
        for (const element of await $$(options.selector)) {
            if (await element.isDisplayed()) {
                await element.saveScreenshot(`${file}.png`);
                return;
            }
        }
        // Obsidian mobile has no status bar, so a missing element there only means there is nothing to show.
        if (mobile) return;
        throw new Error(`capture "${name}": no visible ${options.selector}`);
    }
}

// Views slide in on mobile, and a screenshot taken mid-slide has another size every run.
async function waitUntilStill(selector: string): Promise<void> {
    await browser.execute(async (sel) => {
        let previous = "";
        let still = 0;
        for (let i = 0; i < 40 && still < 3; i++) {
            const el = [...document.querySelectorAll<HTMLElement>(sel)].find(
                (e) => e.offsetParent !== null,
            );
            const rect = el ? JSON.stringify(el.getBoundingClientRect()) : "";
            still = rect === previous ? still + 1 : 0;
            previous = rect;
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    }, selector);
}

async function freezeAnimations(): Promise<void> {
    await browser.execute(async () => {
        if (!document.getElementById("e2e-freeze")) {
            const style = document.createElement("style");
            style.id = "e2e-freeze";
            style.textContent =
                "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; } :focus, :focus-visible { outline: none !important; box-shadow: none !important; }";
            document.head.appendChild(style);
        }
        (document.activeElement as HTMLElement | null)?.blur();
        await new Promise((resolve) => setTimeout(resolve, 200));
    });
}

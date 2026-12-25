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

// Saves `<E2E_CAPTURE_DIR>/<name>.json` and `.png` for the compare runner. Does nothing in normal runs.
export async function capture(name: string, options: CaptureOptions = {}): Promise<void> {
    const dir = process.env.E2E_CAPTURE_DIR;
    if (!dir) return;

    await freezeAnimations();
    const file = path.resolve(dir, name);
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
        for (const element of await $$(options.selector)) {
            if (await element.isDisplayed()) {
                await element.saveScreenshot(`${file}.png`);
                return;
            }
        }
        throw new Error(`capture "${name}": no visible ${options.selector}`);
    }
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

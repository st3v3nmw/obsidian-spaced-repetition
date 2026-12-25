import { $, browser } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

export const PLUGIN_ID = "obsidian-spaced-repetition";
export const DATA_JSON = `.obsidian/plugins/${PLUGIN_ID}/data.json`;

// Commands and views exist only after the first vault scan.
export async function waitForPluginReady(): Promise<void> {
    await browser.waitUntil(
        async () =>
            browser.execute(
                (id) => (window as any).app.plugins.plugins[id]?.isInitialized === true,
                PLUGIN_ID,
            ),
        { timeout: 30000, timeoutMsg: "plugin did not finish initializing" },
    );
    if (process.env.E2E_CAPTURE_DIR) await seedRandom();
}

// Card order is random, so capture runs fix the seed to make two builds show the same cards.
export async function seedRandom(): Promise<void> {
    await browser.execute(() => {
        let state = 0x2f6e2b1;
        Math.random = () => {
            state = (state + 0x6d2b79f5) | 0;
            let t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    });
}

// Restarts Obsidian on the same vault copy. Overrides merge into the full live settings, because a
// partial settings object drops the default cloze pattern.
export async function restartObsidian(overrides?: Record<string, unknown>): Promise<void> {
    const vault = obsidianPage.getVaultPath();
    if (overrides) {
        const current = await browser.execute(
            (id) =>
                JSON.parse(
                    JSON.stringify(
                        (window as any).app.plugins.plugins[id].dataManager.settingsManager
                            .settings,
                    ),
                ),
            PLUGIN_ID,
        );
        await obsidianPage.write(
            DATA_JSON,
            JSON.stringify({ settings: { ...current, ...overrides } }),
        );
    }
    await browser.reloadObsidian({ vault, copy: false });
    await waitForPluginReady();
}

export async function readDataJson(): Promise<any> {
    return JSON.parse(await obsidianPage.read(DATA_JSON));
}

export async function startFlashcardReview(): Promise<void> {
    // The sync this triggers shuffles the queues; Obsidian also calls Math.random, so reseed right before.
    if (process.env.E2E_CAPTURE_DIR) await seedRandom();
    await browser.executeObsidianCommand(`${PLUGIN_ID}:srs-review-flashcards`);
    await browser.waitUntil(
        async () => browser.execute(() => !!document.querySelector(".sr-view")),
        {
            timeoutMsg: "flashcard review did not open",
        },
    );
}

export interface DeckCounts {
    due: number;
    new: number;
    later: number;
    total: number;
}

// Counts for every row of the deck tree, by deck name.
export async function readDeckTree(): Promise<Record<string, DeckCounts>> {
    return browser.execute(() => {
        const tree: Record<string, DeckCounts> = {};
        document.querySelectorAll(".sr-tree-row:not(.sr-header-row)").forEach((row) => {
            const self = row.querySelector(":scope > .tree-item-self");
            if (!self) return;
            const counts = [...self.querySelectorAll(".sr-tree-stats-count")].map((c) =>
                Number(c.textContent),
            );
            const text = (self.textContent ?? "").trim();
            const name = text.slice(0, text.length - counts.join("").length).trim();
            if (counts.length === 4) {
                tree[name] = {
                    due: counts[0],
                    new: counts[1],
                    later: counts[2],
                    total: counts[3],
                };
            }
        });
        return tree;
    });
}

export async function openDeck(name: string): Promise<void> {
    const clicked = await browser.execute((deck) => {
        const row = [...document.querySelectorAll(".sr-tree-row:not(.sr-header-row)")].find((r) => {
            const self = r.querySelector(":scope > .tree-item-self");
            const counts: Element[] = [...(self?.querySelectorAll(".sr-tree-stats-count") ?? [])];
            const tail = counts.map((c) => c.textContent).join("");
            const text = (self?.textContent ?? "").trim();
            return text.slice(0, text.length - tail.length).trim() === deck;
        });
        const target = row?.querySelector<HTMLElement>(":scope > .tree-item-self");
        target?.click();
        return !!target;
    }, name);
    if (!clicked) throw new Error(`deck "${name}" not found in the deck tree`);
    await $(".sr-card-container .sr-content").waitForDisplayed();
}

// Buttons exist twice while views swap, so click the visible one.
async function clickVisible(selector: string): Promise<void> {
    await browser.waitUntil(
        async () =>
            browser.execute((sel) => {
                const el = [...document.querySelectorAll<HTMLElement>(sel)].find(
                    (e) => e.offsetParent !== null,
                );
                el?.click();
                return !!el;
            }, selector),
        { timeoutMsg: `no visible ${selector} to click` },
    );
}

export async function currentCardText(): Promise<string> {
    return browser.execute(
        () =>
            [...document.querySelectorAll<HTMLElement>(".sr-card-container .sr-content")].find(
                (e) => e.offsetParent !== null,
            )?.innerText ?? "",
    );
}

export type Rating = "again" | "hard" | "good" | "easy";

export async function showAnswer(): Promise<void> {
    await clickVisible(".sr-show-answer-button");
}

export async function rate(rating: Rating): Promise<void> {
    await clickVisible(`.sr-${rating}-button`);
}

export async function showAnswerAndRate(rating: Rating): Promise<void> {
    await showAnswer();
    await rate(rating);
}

// Rates the next `count` cards and returns each front.
export async function reviewCards(count: number, rating: Rating): Promise<string[]> {
    const fronts: string[] = [];
    for (let i = 0; i < count; i++) {
        fronts.push(await currentCardText());
        await showAnswerAndRate(rating);
    }
    return fronts;
}

export async function cardStatusBarText(): Promise<string> {
    return browser.execute(() =>
        (
            document.querySelector(".status-bar-item.plugin-obsidian-spaced-repetition.card-review")
                ?.textContent ?? ""
        )
            .replace(/\s+/g, " ")
            .trim(),
    );
}

export async function noteStatusBarText(): Promise<string> {
    return browser.execute(() =>
        (
            document.querySelector(".status-bar-item.plugin-obsidian-spaced-repetition.note-review")
                ?.textContent ?? ""
        )
            .replace(/\s+/g, " ")
            .trim(),
    );
}

export function isoDate(offsetDays = 0): string {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The settings modal is detached under the driver, so specs query the live tab element instead.
export async function openSettingsTab(): Promise<void> {
    await browser.execute(async (id) => {
        const setting = (window as any).app.setting;
        setting.open();
        setting.openTabById(id);
        await new Promise((resolve) => setTimeout(resolve, 300));
    }, PLUGIN_ID);
}

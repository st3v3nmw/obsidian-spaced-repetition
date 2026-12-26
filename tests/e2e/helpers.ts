import { browser } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { currentSpec, saveCoverage, startCoverage } from "./coverage";

export const PLUGIN_ID = "obsidian-spaced-repetition";
export const DATA_JSON = `.obsidian/plugins/${PLUGIN_ID}/data.json`;

// Commands and views exist only after the first vault scan.
// True for the capability that runs with emulateMobile.
export function isMobileRun(): boolean {
    return !!browser.requestedCapabilities["wdio:obsidianOptions"]?.emulateMobile;
}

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
    await startCoverage();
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
    await saveCoverage(currentSpec());
    await browser.reloadObsidian({ vault, copy: false });
    await waitForPluginReady();
}

export async function readDataJson(): Promise<any> {
    return JSON.parse(await obsidianPage.read(DATA_JSON));
}

// Closes the review, whether it is a modal (desktop) or a tab (mobile).
export async function closeReview(): Promise<void> {
    const open = await browser.execute(() =>
        [...document.querySelectorAll<HTMLElement>(".sr-view")].some(
            (e) => e.offsetParent !== null,
        ),
    );
    if (!open) return;
    await clickVisible(".sr-modal-close-button");
    await browser.waitUntil(
        async () =>
            browser.execute(
                () =>
                    ![...document.querySelectorAll<HTMLElement>(".sr-view")].some(
                        (e) => e.offsetParent !== null,
                    ),
            ),
        { timeoutMsg: "the review did not close" },
    );
}

export async function startFlashcardReview(mode: "review" | "cram" = "review"): Promise<void> {
    // The sync this triggers shuffles the queues, and Obsidian also calls Math.random, so reseed right before.
    if (process.env.E2E_CAPTURE_DIR) await seedRandom();
    const command = mode === "cram" ? "srs-cram-flashcards" : "srs-review-flashcards";
    await browser.executeObsidianCommand(`${PLUGIN_ID}:${command}`);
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
    // The tree fills in as the first scan finishes, so wait for the row.
    await browser.waitUntil(
        async () =>
            browser.execute((deck) => {
                const row = [...document.querySelectorAll(".sr-tree-row:not(.sr-header-row)")].find(
                    (r) => {
                        const self = r.querySelector(":scope > .tree-item-self");
                        const counts: Element[] = [
                            ...(self?.querySelectorAll(".sr-tree-stats-count") ?? []),
                        ];
                        const tail = counts.map((c) => c.textContent).join("");
                        const text = (self?.textContent ?? "").trim();
                        return text.slice(0, text.length - tail.length).trim() === deck;
                    },
                );
                const target = row?.querySelector<HTMLElement>(":scope > .tree-item-self");
                target?.click();
                return !!target;
            }, name),
        { timeout: 15000, timeoutMsg: `deck "${name}" not found in the deck tree` },
    );
    // On mobile the review is a tab, so an older one can still be in the page.
    await waitForNextCard();
}

// Buttons exist twice while views swap, so click the visible one.
export async function clickVisible(selector: string): Promise<void> {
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

// Opens the card's three-dot menu and picks an item by its title.
export async function clickCardMenuItem(title: string): Promise<void> {
    // Native menus are not part of the page.
    await browser.execute(() => (window as any).app.vault.setConfig("nativeMenus", false));
    await clickVisible(".sr-menu-dots-button");
    await browser.waitUntil(
        async () =>
            browser.execute((label) => {
                const item = [...document.querySelectorAll<HTMLElement>(".menu .menu-item")].find(
                    (e) => e.textContent?.trim() === label,
                );
                item?.click();
                return !!item;
            }, title),
        { timeoutMsg: `no "${title}" item in the card menu` },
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
// Rating swaps the card asynchronously, and the old card stays up, answer side showing, until the
// next one is drawn. So wait for a front, which is the only side with a Show Answer button.
export async function waitForNextCard(previous = ""): Promise<void> {
    await browser.waitUntil(
        async () => {
            const front = await browser.execute(() =>
                [...document.querySelectorAll<HTMLElement>(".sr-show-answer-button")].some(
                    (e) => e.offsetParent !== null,
                ),
            );
            const text = await currentCardText();
            return front && text !== "" && text !== previous;
        },
        { timeoutMsg: "the next card never showed" },
    );
}

export async function reviewCards(count: number, rating: Rating): Promise<string[]> {
    const fronts: string[] = [];
    for (let i = 0; i < count; i++) {
        fronts.push(await currentCardText());
        await showAnswerAndRate(rating);
        if (i < count - 1) await waitForNextCard(fronts[i]);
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

// Clicks the button of a row in the plugin's settings tab, by the row's name.
export async function clickSettingButton(name: string): Promise<void> {
    await browser.execute((text) => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const button = [...root.querySelectorAll(".setting-item")]
            .filter((e) => e.querySelector(".setting-item-name")?.textContent?.trim() === text)
            .map((e) => e.querySelector<HTMLElement>("button"))
            .find((e) => e);
        if (!button) throw new Error(`no button in the "${text}" setting`);
        button.click();
    }, name);
}

// Writes a note and waits for Obsidian to index it, so the next scan sees its tags.
export async function writeNote(notePath: string, content: string): Promise<void> {
    await browser.execute((path) => {
        const app = (window as any).app;
        (window as any).__e2eIndexed = new Promise<void>((resolve) => {
            const ref = app.metadataCache.on("changed", (file: { path: string }) => {
                if (file.path !== path) return;
                app.metadataCache.offref(ref);
                resolve();
            });
        });
    }, notePath);
    await obsidianPage.write(notePath, content);
    await browser.execute(() => (window as any).__e2eIndexed);
}

export async function moveNote(from: string, to: string): Promise<void> {
    await browser.execute(
        async (source, target) => {
            const app = (window as any).app;
            const folder = target.slice(0, target.lastIndexOf("/"));
            if (folder && !app.vault.getAbstractFileByPath(folder)) {
                await app.vault.createFolder(folder);
            }
            await app.vault.rename(app.vault.getAbstractFileByPath(source), target);
        },
        from,
        to,
    );
}

// Reopens the review, which scans the vault, and returns the deck tree it shows.
// A vault with a single deck skips the tree and opens that deck, so keep two decks around.
export async function reviewTree(): Promise<Record<string, DeckCounts>> {
    await closeReview();
    await startFlashcardReview();
    await browser.waitUntil(async () => "All Decks" in (await readDeckTree()), {
        timeoutMsg: "the deck tree never showed",
    });
    return readDeckTree();
}

// Confirms the open confirmation modal and waits for it to close, which is when its work is done.
// Modals that a settings button opens live in the settings window, which is the active document.
export async function confirmModal(waitForClose = true): Promise<void> {
    const container = ".sr-confirmation-modal-button-container";
    await browser.waitUntil(
        async () =>
            browser.execute((selector) => {
                const doc: Document = (window as any).activeDocument ?? document;
                const button = doc.querySelector<HTMLElement>(`${selector} .mod-warning`);
                button?.click();
                return !!button;
            }, container),
        { timeoutMsg: "no confirmation modal to confirm" },
    );
    if (!waitForClose) return;
    await browser.waitUntil(
        async () =>
            browser.execute(
                (selector) => !((window as any).activeDocument ?? document).querySelector(selector),
                container,
            ),
        { timeout: 60000, timeoutMsg: "the confirmation modal did not close" },
    );
}

// Closes a confirmation modal that is still open, with its cancel button.
export async function cancelModal(): Promise<void> {
    await browser.execute(() => {
        const doc: Document = (window as any).activeDocument ?? document;
        doc.querySelector<HTMLElement>(
            ".sr-confirmation-modal-button-container button:not(.mod-warning)",
        )?.click();
    });
}

// Opens the "More options" menu of a note, which is where its file menu items show.
export async function openFileMenu(notePath: string): Promise<string[]> {
    await obsidianPage.openFile(notePath);
    await browser.execute(() => (window as any).app.vault.setConfig("nativeMenus", false));
    await browser.waitUntil(
        async () =>
            browser.execute(() => {
                const button = [
                    ...document.querySelectorAll<HTMLElement>(
                        ".workspace-leaf.mod-active .view-action",
                    ),
                ].find((e) => e.getAttribute("aria-label") === "More options");
                button?.click();
                return !!document.querySelector(".menu .menu-item");
            }),
        { timeoutMsg: "the file menu did not open" },
    );
    return browser.execute(() =>
        [...document.querySelectorAll(".menu .menu-item")].map((e) => e.textContent?.trim() ?? ""),
    );
}

export async function closeMenus(): Promise<void> {
    await browser.execute(() => {
        for (const type of ["mousedown", "mouseup", "click"]) {
            document.body.dispatchEvent(new MouseEvent(type, { bubbles: true }));
        }
    });
    await browser.waitUntil(async () => browser.execute(() => !document.querySelector(".menu")), {
        timeoutMsg: "the menu did not close",
    });
}

export async function clickFileMenuItem(notePath: string, title: string): Promise<void> {
    await openFileMenu(notePath);
    await browser.execute((label) => {
        [...document.querySelectorAll<HTMLElement>(".menu .menu-item")]
            .find((e) => e.textContent?.trim() === label)
            ?.click();
    }, title);
}

export type QueueEntry = { section: string; note: string; indicator: string };

export async function readQueue(): Promise<QueueEntry[]> {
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

// A test for a bug that is open. It passes while the body still fails. Once the bug is fixed
// it shows as pending, with a warning to turn it into a plain `it`.
export function knownBug(title: string, body: () => Promise<void>): void {
    it(`[known bug] ${title}`, async function () {
        let failed = false;
        try {
            await body();
        } catch {
            failed = true;
        }
        if (!failed) {
            console.warn(`The bug "${title}" is fixed. Turn its test into a plain it().`);
            this.skip();
        }
    });
}

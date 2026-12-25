// @e2e smoke
import { browser, expect } from "@wdio/globals";

import { ALL_DECKS } from "../fixtures";
import {
    cardStatusBarText,
    isMobileRun,
    noteStatusBarText,
    PLUGIN_ID,
    waitForPluginReady,
} from "../helpers";

async function pluginCommands(): Promise<string[]> {
    return browser.execute(
        (id) =>
            Object.keys((window as any).app.commands.commands).filter((c) =>
                c.startsWith(`${id}:`),
            ),
        PLUGIN_ID,
    );
}

// Which of the plugin's status bar items exist, by type.
async function statusBarItems(): Promise<string[]> {
    return browser.execute(() =>
        [...document.querySelectorAll(".status-bar-item.plugin-obsidian-spaced-repetition")]
            .map(
                (e) =>
                    ["card-review", "note-review", "update-available"].find((c) =>
                        e.classList.contains(c),
                    ) ?? "?",
            )
            .sort(),
    );
}

const ALL_ITEMS = ["card-review", "note-review", "update-available"];

describe("Lifecycle", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("enables the plugin and registers its commands", async function () {
        const enabled = await browser.execute(
            (id) => (window as any).app.plugins.enabledPlugins.has(id),
            PLUGIN_ID,
        );
        expect(enabled).toBe(true);

        const ids = await pluginCommands();
        expect(ids).toContain(`${PLUGIN_ID}:srs-review-flashcards`);
        expect(ids).toContain(`${PLUGIN_ID}:srs-open-review-queue-view`);
    });

    // Nothing opens a review here, so the counts come from the scan at startup alone.
    it("counts the whole vault as soon as it has started", async function () {
        expect(await statusBarItems()).toEqual(ALL_ITEMS);
        if (isMobileRun()) return;
        expect(await cardStatusBarText()).toBe(`${ALL_DECKS.due + ALL_DECKS.new} card(s) due`);
        expect(await noteStatusBarText()).toBe("2 note(s) due");
    });

    it("removes everything when disabled and restores it once when enabled again", async function () {
        const commands = (await pluginCommands()).sort();

        await browser.execute((id) => (window as any).app.plugins.disablePlugin(id), PLUGIN_ID);
        expect(await pluginCommands()).toEqual([]);
        expect(await statusBarItems()).toEqual([]);

        await browser.execute((id) => (window as any).app.plugins.enablePlugin(id), PLUGIN_ID);
        await waitForPluginReady();
        expect((await pluginCommands()).sort()).toEqual(commands);
        await browser.waitUntil(async () => (await statusBarItems()).length > 0);
        expect(await statusBarItems()).toEqual(ALL_ITEMS);
    });
});

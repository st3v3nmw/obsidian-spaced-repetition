import { browser, expect } from "@wdio/globals";

import { cardStatusBarText, PLUGIN_ID, waitForPluginReady } from "../../helpers";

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

    it("shows the review status bar items", async function () {
        await browser.waitUntil(async () => (await cardStatusBarText()) !== "", {
            timeoutMsg: "the card status bar item never showed",
        });
        expect(await statusBarItems()).toEqual(ALL_ITEMS);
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

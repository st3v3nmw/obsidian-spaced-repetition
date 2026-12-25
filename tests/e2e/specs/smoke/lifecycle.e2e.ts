import { browser, expect } from "@wdio/globals";

import {
    openSettingsTab,
    PLUGIN_ID,
    readDataJson,
    restartObsidian,
    waitForPluginReady,
} from "../../helpers";

describe("Lifecycle and settings", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("enables the plugin and registers its commands", async function () {
        const enabled = await browser.execute(
            (id) => (window as any).app.plugins.enabledPlugins.has(id),
            PLUGIN_ID,
        );
        expect(enabled).toBe(true);

        const ids = await browser.execute(
            (id) =>
                Object.keys((window as any).app.commands.commands).filter((c) =>
                    c.startsWith(`${id}:`),
                ),
            PLUGIN_ID,
        );
        expect(ids).toContain(`${PLUGIN_ID}:srs-review-flashcards`);
        expect(ids).toContain(`${PLUGIN_ID}:srs-open-review-queue-view`);
    });

    it("persists a changed setting and still has it after the plugin restarts", async function () {
        await openSettingsTab();
        await browser.execute(() => {
            const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
            const item = [...root.querySelectorAll(".setting-item")].find((e) =>
                e.textContent?.includes("Bury sibling cards until the next day"),
            );
            const checkbox = item?.querySelector<HTMLElement>(".checkbox-container");
            if (!checkbox) throw new Error("bury siblings toggle not found");
            checkbox.click();
        });

        await browser.waitUntil(
            async () => (await readDataJson()).settings.burySiblingCards === true,
            {
                timeoutMsg: "setting was not written to data.json",
            },
        );

        await restartObsidian();
        expect((await readDataJson()).settings.burySiblingCards).toBe(true);
    });
});

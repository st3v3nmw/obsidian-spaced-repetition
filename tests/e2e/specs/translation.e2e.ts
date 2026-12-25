// @e2e smoke
import { browser, expect } from "@wdio/globals";

import { closeReview, PLUGIN_ID, startFlashcardReview, waitForPluginReady } from "../helpers";

// The plugin reads moment's locale when it loads, so switch it and reload the plugin.
async function useLocale(locale: string): Promise<void> {
    await browser.execute(
        async (code, id) => {
            const app = (window as any).app;
            (window as any).moment.locale(code);
            await app.plugins.disablePlugin(id);
            await app.plugins.enablePlugin(id);
        },
        locale,
        PLUGIN_ID,
    );
    await waitForPluginReady();
}

async function commandName(id: string): Promise<string> {
    return browser.execute(
        (commandId) => (window as any).app.commands.commands[commandId]?.name ?? "",
        `${PLUGIN_ID}:${id}`,
    );
}

describe("Translation", function () {
    before(async function () {
        await waitForPluginReady();
    });

    after(async function () {
        await browser.execute(() => (window as any).moment.locale("en"));
    });

    it("shows the plugin in French when Obsidian is set to French", async function () {
        await useLocale("fr");
        expect(await commandName("srs-review-flashcards")).toContain("Apprendre les flashcards");

        await startFlashcardReview();
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () =>
                        document.querySelector(".sr-view")?.textContent?.includes("Paquets") ??
                        false,
                ),
            { timeoutMsg: "the deck tree did not use the French title" },
        );
        await closeReview();
    });

    it("falls back to English for a language the plugin has no translation for", async function () {
        // Swedish is a language Obsidian supports and the plugin does not.
        await useLocale("sv");
        expect(await commandName("srs-review-flashcards")).toContain("Review flashcards");

        await startFlashcardReview();
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () =>
                        document.querySelector(".sr-view")?.textContent?.includes("Decks") ?? false,
                ),
            { timeoutMsg: "the deck tree did not fall back to English" },
        );
    });
});

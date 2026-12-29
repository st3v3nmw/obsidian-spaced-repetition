import { browser } from "@wdio/globals";

import { capture } from "../capture";
import { openSettingsTab, waitForPluginReady } from "../helpers";

const PAGES = [
    { name: "Flashcards", slug: "flashcards" },
    { name: "Notes", slug: "notes" },
    { name: "Scheduling", slug: "scheduling" },
    { name: "User Interface", slug: "ui" },
    { name: "Data", slug: "data" },
    { name: "Statistics", slug: "statistics" },
];

// Under the driver the settings modal never attaches to the visible document, so the plugin's tab
// is mounted in a modal-shaped wrapper that keeps Obsidian's settings selectors working.
async function mountSettingsTab(): Promise<void> {
    await browser.execute(() => {
        const tab = (window as any).app.setting.activeTab.containerEl as HTMLElement;
        const wrapper = document.body.createDiv({ cls: "modal-container mod-dim" });
        const modal = wrapper.createDiv({ cls: "modal mod-settings e2e-settings-modal" });
        // Show the whole page instead of the visible part of a scrolling modal.
        modal.setCssProps({ height: "auto", "max-height": "none", overflow: "visible" });
        const container = modal.createDiv({ cls: "vertical-tab-content-container" });
        container.createDiv({ cls: "vertical-tab-content" }).appendChild(tab);
    });
}

const capturePage = (name: string) => capture(name, { selector: ".e2e-settings-modal" });

async function openPage(name: string): Promise<void> {
    await browser.execute((text) => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const row = [...root.querySelectorAll<HTMLElement>(".sr-settings-page-title-setting")].find(
            (e) => e.querySelector(".setting-item-name")?.textContent?.trim() === text,
        );
        if (!row) throw new Error(`no settings page row "${text}"`);
        row.click();
    }, name);
    await browser.pause(300);
}

async function backToMainPage(): Promise<void> {
    await browser.execute(() => {
        const root: HTMLElement = (window as any).app.setting.activeTab.containerEl;
        const button = [
            ...root.querySelectorAll<HTMLElement>(".sr-settings-page-back-button"),
        ].find((e) => e.offsetParent !== null);
        button?.click();
    });
    await browser.pause(300);
}

describe("Settings screens", function () {
    before(async function () {
        await waitForPluginReady();
        await openSettingsTab();
        await mountSettingsTab();
    });

    it("captures the main page", async function () {
        await capturePage("settings/main");
    });

    for (const { name, slug } of PAGES) {
        it(`captures the ${name} page`, async function () {
            await openPage(name);
            await capturePage(`settings/${slug}`);
            await backToMainPage();
        });
    }
});

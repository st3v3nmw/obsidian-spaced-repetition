import { browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";

import { renderVault } from "../render-vault.mts";

const appVersion = process.env.OBSIDIAN_VERSION || "latest";
const vaultDir = path.resolve("build/e2e-vaults/docs");
const pluginDir = path.resolve(process.env.E2E_PLUGIN_DIR || "build/e2e-plugin");

renderVault(path.resolve("tests/e2e/vaults/study"), vaultDir);

// Ensure question prompts in Geography notes end with "?" for polished docs screenshots
// without altering the shared E2E study vault assertions.
for (const relPath of ["Flashcards/Geography/Africa.md", "Flashcards/Geography/Europe.md"]) {
    const filePath = path.join(vaultDir, relPath);
    if (fs.existsSync(filePath)) {
        const updated = fs
            .readFileSync(filePath, "utf8")
            .replace(/^((?:What|Which)[^?\n]+)::/gm, "$1?::");
        fs.writeFileSync(filePath, updated);
    }
}

const obsidianDir = path.join(vaultDir, ".obsidian");
fs.mkdirSync(obsidianDir, { recursive: true });
fs.writeFileSync(
    path.join(obsidianDir, "appearance.json"),
    JSON.stringify({ theme: "obsidian" }, null, 2),
);

export const config: WebdriverIO.Config = {
    runner: "local",
    framework: "mocha",
    maxInstances: 1,

    capabilities: [
        {
            browserName: "obsidian",
            browserVersion: appVersion,
            "wdio:specs": ["./capture-docs.e2e.ts"],
            "wdio:obsidianOptions": {
                installerVersion: "latest",
                plugins: [pluginDir],
                vault: vaultDir,
            },
        },
        {
            browserName: "obsidian",
            browserVersion: appVersion,
            "wdio:specs": ["./capture-mobile.e2e.ts"],
            "wdio:obsidianOptions": {
                installerVersion: "latest",
                plugins: [pluginDir],
                vault: vaultDir,
                emulateMobile: true,
            },
            "goog:chromeOptions": {
                mobileEmulation: { deviceMetrics: { width: 390, height: 844 } },
            },
        },
    ],

    services: ["obsidian"],
    reporters: ["obsidian"],
    cacheDir: path.resolve(".obsidian-cache"),

    before: async () => {
        try {
            await browser.setWindowSize(1280, 860);
        } catch {
            console.warn("could not resize the window, so captures may differ in size");
        }
    },

    mochaOpts: {
        ui: "bdd",
        timeout: 60000,
    },
    waitforTimeout: 15000,
    logLevel: "warn",
};

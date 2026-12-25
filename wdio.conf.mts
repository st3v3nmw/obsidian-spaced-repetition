import { browser } from "@wdio/globals";
import * as path from "path";

import { renderVault } from "./tests/e2e/render-vault.mts";

// SUITE=smoke runs the fast specs, SUITE=full runs everything.
const suite = process.env.SUITE || "smoke";
renderVault("tests/e2e/vault", "build/e2e-vault");

const appVersion = process.env.OBSIDIAN_VERSION || "latest";

export const config: WebdriverIO.Config = {
    runner: "local",
    framework: "mocha",
    specs:
        suite === "full" ? ["./tests/e2e/specs/**/*.e2e.ts"] : ["./tests/e2e/specs/smoke/*.e2e.ts"],
    maxInstances: 1,

    capabilities: [
        {
            browserName: "obsidian",
            browserVersion: appVersion,
            "wdio:obsidianOptions": {
                installerVersion: "latest",
                plugins: [process.env.E2E_PLUGIN_DIR || "build/e2e-plugin"],
                vault: "build/e2e-vault",
            },
        },
    ],

    services: ["obsidian"],
    reporters: ["obsidian"],
    cacheDir: path.resolve(".obsidian-cache"),

    // Same window size in every run, so screenshots from two builds line up.
    before: async () => {
        await browser.setWindowSize(1280, 900);
    },

    mochaOpts: {
        ui: "bdd",
        timeout: 60000,
    },
    logLevel: "warn",
};

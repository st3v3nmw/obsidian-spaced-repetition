import { browser } from "@wdio/globals";
import * as path from "path";

import { renderVault } from "./tests/e2e/render-vault.mts";

// SUITE=smoke runs the fast specs, SUITE=full runs everything.
const suite = process.env.SUITE || "smoke";
renderVault("tests/e2e/vault", "build/e2e-vault");

// The mobile run is skipped for captures, which compare desktop screenshots, and with E2E_MOBILE=0.
const mobile = process.env.E2E_MOBILE !== "0" && !process.env.E2E_CAPTURE_DIR;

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
        // The whole suite again in mobile emulation: Platform.isMobile and a phone-sized window.
        ...(mobile
            ? [
                  {
                      browserName: "obsidian",
                      browserVersion: appVersion,
                      "wdio:obsidianOptions": {
                          installerVersion: "latest",
                          plugins: [process.env.E2E_PLUGIN_DIR || "build/e2e-plugin"],
                          vault: "build/e2e-vault",
                          emulateMobile: true,
                      },
                      "goog:chromeOptions": {
                          mobileEmulation: { deviceMetrics: { width: 390, height: 844 } },
                      },
                  },
              ]
            : []),
    ],

    services: ["obsidian"],
    reporters: ["obsidian"],
    cacheDir: path.resolve(".obsidian-cache"),

    // Captures need the same window size in both runs. Not every platform can resize.
    before: async () => {
        if (!process.env.E2E_CAPTURE_DIR) return;
        try {
            await browser.setWindowSize(1280, 900);
        } catch {
            console.warn("could not resize the window; captures may differ in size");
        }
    },

    mochaOpts: {
        ui: "bdd",
        timeout: 60000,
    },
    // Obsidian starts and scans slower on CI runners than on a laptop.
    waitforTimeout: 15000,
    logLevel: "warn",
};

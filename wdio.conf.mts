import { browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";

import { renderVault } from "./tests/e2e/render-vault.mts";

// SUITE=smoke runs the fast specs, SUITE=full runs everything. E2E_SPEC=name runs only the files
// whose path contains it.
const full = process.env.SUITE === "full";

// The mobile run is skipped for captures, which compare desktop screenshots, and with E2E_MOBILE=0.
const mobile = process.env.E2E_MOBILE !== "0" && !process.env.E2E_CAPTURE_DIR;

const appVersion = process.env.OBSIDIAN_VERSION || "latest";

// A spec says how it runs in header lines: "// @e2e smoke" puts it in the smoke run (the full run
// has every spec) and "// @e2e vault=empty" picks its fixture vault, "smoke" by default.
interface SpecInfo {
    file: string;
    smoke: boolean;
    vault: string;
}

function readSpec(file: string): SpecInfo {
    const info: SpecInfo = { file: `./${file}`, smoke: false, vault: "smoke" };
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        const tag = line.match(/^\/\/ @e2e (.+)$/)?.[1].trim();
        if (!tag) break;
        if (tag === "smoke") info.smoke = true;
        else if (tag.startsWith("vault=")) info.vault = tag.slice("vault=".length);
        else throw new Error(`${file}: unknown tag "@e2e ${tag}"`);
    }
    if (!fs.existsSync(`tests/e2e/vaults/${info.vault}`)) {
        throw new Error(`${file}: there is no vault "${info.vault}"`);
    }
    return info;
}

const specs = fs
    .readdirSync("tests/e2e/specs")
    .filter((file) => file.endsWith(".e2e.ts"))
    .map((file) => readSpec(`tests/e2e/specs/${file}`))
    .filter((spec) => full || spec.smoke)
    .filter((spec) => spec.file.includes(process.env.E2E_SPEC ?? ""));

// Specs that share a vault run together.
const groups = [...new Set(specs.map((spec) => spec.vault))].map((vault) => ({
    vault,
    specs: specs.filter((spec) => spec.vault === vault).map((spec) => spec.file),
}));

for (const { vault } of groups) {
    renderVault(`tests/e2e/vaults/${vault}`, `build/e2e-vaults/${vault}`);
}

const capabilities = groups.flatMap(({ vault, specs }) => {
    const base = {
        browserName: "obsidian",
        browserVersion: appVersion,
        "wdio:specs": specs,
    };
    const options = {
        installerVersion: "latest",
        plugins: [process.env.E2E_PLUGIN_DIR || "build/e2e-plugin"],
        vault: `build/e2e-vaults/${vault}`,
    };
    return [
        { ...base, "wdio:obsidianOptions": options },
        // The whole group again in mobile emulation: Platform.isMobile and a phone-sized window.
        ...(mobile
            ? [
                  {
                      ...base,
                      "wdio:obsidianOptions": { ...options, emulateMobile: true },
                      "goog:chromeOptions": {
                          mobileEmulation: { deviceMetrics: { width: 390, height: 844 } },
                      },
                  },
              ]
            : []),
    ];
});

export const config: WebdriverIO.Config = {
    runner: "local",
    framework: "mocha",
    maxInstances: 1,

    capabilities,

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

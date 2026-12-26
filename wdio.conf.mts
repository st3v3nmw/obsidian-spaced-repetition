import { browser } from "@wdio/globals";
import * as fs from "fs";
import * as path from "path";

import { currentSpec, saveCoverage } from "./tests/e2e/coverage";
import { renderVault } from "./tests/e2e/render-vault.mts";

// E2E_SPEC=a,b runs the spec files whose path contains one of the parts. E2E_SMOKE=1 adds the specs
// tagged "// @e2e smoke", or runs only those when E2E_SPEC is not set. E2E_MOBILE=0 skips mobile.
const mobile = process.env.E2E_MOBILE !== "0";

const appVersion = process.env.OBSIDIAN_VERSION || "latest";

// A spec picks its fixture vault in a header line, "// @e2e vault=empty". The default is "study".
interface SpecInfo {
    file: string;
    vault: string;
    smoke: boolean;
}

function readSpec(file: string): SpecInfo {
    const info: SpecInfo = { file: `./${file}`, vault: "study", smoke: false };
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        const tag = line.match(/^\/\/ @e2e (.+)$/)?.[1].trim();
        if (!tag) break;
        if (tag.startsWith("vault=")) info.vault = tag.slice("vault=".length);
        else if (tag === "smoke") info.smoke = true;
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
    .filter((spec) => {
        const parts = (process.env.E2E_SPEC ?? "").split(",").filter(Boolean);
        const smoke = Boolean(process.env.E2E_SMOKE);
        if (parts.length === 0 && !smoke) return true;
        return parts.some((part) => spec.file.includes(part)) || (smoke && spec.smoke);
    });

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
    before: async (capabilities, specs) => {
        const mobile = (capabilities as any)["wdio:obsidianOptions"]?.emulateMobile
            ? ".mobile"
            : "";
        process.env.E2E_COVERAGE_SPEC = `${path.basename(specs[0]).replace(".e2e.ts", "")}${mobile}`;
        if (!process.env.E2E_CAPTURE_DIR) return;
        try {
            await browser.setWindowSize(1280, 900);
        } catch {
            console.warn("could not resize the window, so captures may differ in size");
        }
    },

    after: async () => {
        await saveCoverage(currentSpec());
    },

    mochaOpts: {
        ui: "bdd",
        timeout: 60000,
    },
    // Obsidian starts and scans slower on CI runners than on a laptop.
    waitforTimeout: 15000,
    logLevel: "warn",
};

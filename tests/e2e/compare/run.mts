import { execFileSync, spawnSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

import { buildReport } from "./report.mts";

// pnpm e2e:compare [--base <ref>] [--report-only]
// Builds the plugin from the merge base and from the working tree, runs the branch's specs
// against both builds, and writes build/e2e-compare/report with what changed. E2E_SPEC narrows
// the specs. Exits with 1 when a spec fails on the branch build.
const args = process.argv.slice(2);
const baseRef = args.includes("--base") ? args[args.indexOf("--base") + 1] : "origin/main";
const reportOnly = args.includes("--report-only");

const root = process.cwd();
const work = path.join(root, "build", "e2e-compare");
const run = (command: string, commandArgs: string[], cwd = root) =>
    execFileSync(command, commandArgs, { cwd, stdio: "inherit" });

function buildBase(mergeBase: string): void {
    const source = path.join(work, "base-src");
    run("git", ["worktree", "add", "--detach", source, mergeBase]);
    try {
        run("pnpm", ["install", "--frozen-lockfile", "--prefer-offline"], source);
        run("node", ["esbuild.config.mjs", "production"], source);
        run("node", ["tests/e2e/stage-plugin.mjs", source, path.join(work, "plugin-base")]);
    } finally {
        run("git", ["worktree", "remove", "--force", source]);
    }
}

function runSuite(side: "base" | "branch"): boolean {
    const result = spawnSync("pnpm", ["exec", "wdio", "run", "./wdio.conf.mts"], {
        cwd: root,
        stdio: "inherit",
        env: {
            ...process.env,
            E2E_PLUGIN_DIR: path.join(work, `plugin-${side}`),
            E2E_CAPTURE_DIR: path.join(work, "captures", side),
        },
    });
    return result.status === 0;
}

let baseOk: boolean | undefined;
let branchOk: boolean | undefined;

if (!reportOnly) {
    const mergeBase = execFileSync("git", ["merge-base", baseRef, "HEAD"], { cwd: root })
        .toString()
        .trim();
    console.log(`Comparing against ${baseRef} (${mergeBase.slice(0, 8)})`);

    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work, { recursive: true });

    buildBase(mergeBase);
    run("node", ["esbuild.config.mjs", "production"]);
    run("node", ["tests/e2e/stage-plugin.mjs", ".", path.join(work, "plugin-branch")]);

    // Specs written for the branch may fail on the base, so a failing base run is not an error.
    baseOk = runSuite("base");
    branchOk = runSuite("branch");
    if (!baseOk)
        console.log("Some specs failed on the base build, so their captures may be missing.");
    if (!branchOk) console.log("Some specs failed on the branch build.");
}

const captures = buildReport(
    path.join(work, "captures", "base"),
    path.join(work, "captures", "branch"),
    path.join(work, "report"),
);
const changed = captures.filter((c) => c.status !== "unchanged");
console.log(`\n${changed.length} of ${captures.length} captures differ.`);
for (const c of changed) {
    console.log(`  ${c.status.padEnd(8)} ${c.name}`);
}
console.log(`Report: ${path.join(work, "report", "index.html")}`);

fs.writeFileSync(
    path.join(work, "report", "summary.json"),
    JSON.stringify(
        {
            selection: process.env.E2E_SELECTION ?? "",
            specs: process.env.E2E_SPEC ?? "",
            baseOk,
            branchOk,
            total: captures.length,
            captures: changed,
        },
        null,
        2,
    ),
);
if (branchOk === false) process.exit(1);

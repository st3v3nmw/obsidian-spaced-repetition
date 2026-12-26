import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

import { updateReportsBranch } from "./reports-branch.mts";

const MAX_AGE_DAYS = 30;
const MAX_AGE_MS = MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

const repo = process.env.REPO ?? "";
const token = process.env.GH_TOKEN ?? "";
const args = process.argv.slice(2);

function openPullRequests(): Set<string> {
    const out = execFileSync(
        "gh",
        ["api", "--paginate", `repos/${repo}/pulls?state=open`, "--jq", ".[].number"],
        { encoding: "utf8" },
    );
    return new Set(out.split("\n").filter(Boolean));
}

function isStale(folder: string): boolean {
    try {
        const { published } = JSON.parse(fs.readFileSync(path.join(folder, "meta.json"), "utf8"));
        return Date.now() - new Date(published).getTime() > MAX_AGE_MS;
    } catch {
        return true;
    }
}

if (args[0] === "--pr") {
    const pr = args[1];
    if (!/^\d+$/.test(pr)) throw new Error("--pr needs a number");
    updateReportsBranch(repo, token, `drop e2e report for #${pr}`, (dir) => {
        const folder = path.join(dir, `pr-${pr}`);
        const existed = fs.existsSync(folder);
        fs.rmSync(folder, { recursive: true, force: true });
        return existed;
    });
} else if (args[0] === "--sweep") {
    const open = openPullRequests();
    updateReportsBranch(repo, token, "sweep old e2e reports", (dir) => {
        let removed = false;
        for (const name of fs.readdirSync(dir).filter((n) => /^pr-\d+$/.test(n))) {
            const folder = path.join(dir, name);
            if (!open.has(name.slice(3)) || isStale(folder)) {
                fs.rmSync(folder, { recursive: true, force: true });
                removed = true;
            }
        }
        return removed;
    });
} else {
    throw new Error("usage: cleanup.mts --pr <number> | --sweep");
}

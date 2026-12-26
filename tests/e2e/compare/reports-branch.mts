import { execFileSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export const REPORTS_BRANCH = "e2e-reports";
const ATTEMPTS = 5;

// The branch is a single force pushed commit, so deleted screenshots leave no history.
// `change` returns whether it modified the checkout; a push that loses a race starts over.
export function updateReportsBranch(
    repo: string,
    token: string,
    message: string,
    change: (dir: string) => boolean,
): void {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
        try {
            tryUpdate(repo, token, message, change);
            return;
        } catch (error) {
            if (attempt === ATTEMPTS) throw error;
            console.log(`e2e-reports: push failed, trying again (${attempt}/${ATTEMPTS})`);
        }
    }
}

function tryUpdate(
    repo: string,
    token: string,
    message: string,
    change: (dir: string) => boolean,
): void {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "e2e-reports-"));
    const git = (...args: string[]) =>
        execFileSync("git", args, { cwd: dir, stdio: ["ignore", "pipe", "inherit"] })
            .toString()
            .trim();

    git("init", "--quiet");
    git("config", "user.name", "github-actions[bot]");
    git("config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com");
    git("remote", "add", "origin", `https://x-access-token:${token}@github.com/${repo}.git`);

    const current = git("ls-remote", "--heads", "origin", REPORTS_BRANCH).split(/\s/)[0];
    if (current) {
        git("fetch", "--quiet", "--depth", "1", "origin", REPORTS_BRANCH);
        git("checkout", "--quiet", "FETCH_HEAD");
    }

    if (!change(dir)) {
        console.log("e2e-reports: nothing to change");
        return;
    }
    git("checkout", "--quiet", "--orphan", "single");
    git("add", "--all");
    git("commit", "--quiet", "--allow-empty", "-m", message);
    git(
        "push",
        "--quiet",
        `--force-with-lease=${REPORTS_BRANCH}:${current}`,
        "origin",
        `single:${REPORTS_BRANCH}`,
    );
}

import { execFileSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

import { REPORTS_BRANCH, updateReportsBranch } from "./reports-branch.mts";

// Runs from the default branch and treats the artifact as untrusted: only summary.json,
// pr-number and PNG files are read, and everything printed in the comment is escaped.

export const MARKER = "<!-- e2e-report -->";
const MAX_COMMENT_CHARS = 60_000;
const MAX_STATE_ROWS = 10;
const MAX_CELL_CHARS = 160;
const SHORT_SHA = 7;
const MAX_IMAGE_BYTES = 3_000_000;
const SIDES = ["base", "branch"] as const;

interface Capture {
    name: string;
    status: string;
    stateChanges: { path: string; before: string; after: string }[];
    pixels: string;
    diffPixels: number;
}

interface Summary {
    skipped?: boolean;
    selection: string;
    baseOk?: boolean;
    branchOk?: boolean;
    total?: number;
    captures: Capture[];
}

const code = (text: string | number, max = MAX_CELL_CHARS) => {
    const clean = String(text).replace(/[`\r\n]+/g, " ");
    const short = clean.length > max ? `${clean.slice(0, max)}...` : clean;
    return `\`${short.replace(/\|/g, "\\|")}\``;
};

function readSummary(dir: string): Summary {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8"));
    const captures: Capture[] = (Array.isArray(raw.captures) ? raw.captures : [])
        .filter((c: Capture) => typeof c?.name === "string" && /^[\w\-./ ]+$/.test(c.name))
        .filter((c: Capture) => !c.name.split("/").includes(".."));
    return {
        skipped: raw.skipped === true,
        selection: String(raw.selection ?? ""),
        baseOk: raw.baseOk,
        branchOk: raw.branchOk,
        total: Number(raw.total) || undefined,
        captures: captures.map((c) => ({
            ...c,
            stateChanges: Array.isArray(c.stateChanges) ? c.stateChanges : [],
        })),
    };
}

function hasImage(file: string): boolean {
    if (!fs.existsSync(file) || fs.statSync(file).size > MAX_IMAGE_BYTES) return false;
    const head = Buffer.alloc(8);
    const fd = fs.openSync(file, "r");
    fs.readSync(fd, head, 0, 8, 0);
    fs.closeSync(fd);
    return head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
}

export function renderComment(
    summary: Summary,
    images: Map<string, string[]>,
    sha: string,
    runUrl: string,
    imageUrl: string,
) {
    const lines = [MARKER, "### End-to-end testing report", ""];
    const commit = `\`${sha.slice(0, SHORT_SHA)}\``;

    if (summary.skipped) {
        lines.push(`No e2e specs needed for ${commit}: ${code(summary.selection)}.`);
        return lines.join("\n");
    }

    const result = summary.branchOk === false ? "A spec **failed**" : "Specs passed";
    lines.push(
        `${result} on ${commit} (${code(summary.selection)}, desktop and mobile). [Run](${runUrl})`,
    );
    if (summary.baseOk === false) {
        lines.push("", "Some specs failed on the base build, so their captures may show as new.");
    }

    if (summary.captures.length === 0) {
        lines.push("", `No differences against the base in ${summary.total ?? 0} captures.`);
    } else {
        lines.push(
            "",
            `${summary.captures.length} of ${summary.total ?? "?"} captures differ from the base.`,
        );
    }

    // GitHub rejects comments over 65,536 characters, so captures are added until the budget is
    // spent. Largest changes first, so the ones left for the artifact are the smallest.
    let length = lines.join("\n").length;
    let shown = 0;
    for (const capture of [...summary.captures].sort(byChangeSize)) {
        const block = renderCapture(capture, images, imageUrl);
        length += block.join("\n").length + 1;
        if (length > MAX_COMMENT_CHARS) break;
        lines.push(...block);
        shown++;
    }
    if (summary.captures.length > shown) {
        lines.push(
            "",
            `${summary.captures.length - shown} smaller differences are in the run's report artifact.`,
        );
    }
    return lines.join("\n");
}

// Size changes, new and removed captures and changed state come before pixel differences, which
// are ordered by how many pixels changed.
function changeWeight(capture: Capture): number {
    const structural =
        capture.status !== "changed" ||
        capture.pixels === "size" ||
        capture.stateChanges.length > 0;
    return structural ? Number.POSITIVE_INFINITY : capture.diffPixels;
}

function byChangeSize(a: Capture, b: Capture): number {
    const weightA = changeWeight(a);
    const weightB = changeWeight(b);
    if (weightA !== weightB) return weightB > weightA ? 1 : -1;
    return a.name.localeCompare(b.name);
}

function renderCapture(
    capture: Capture,
    images: Map<string, string[]>,
    imageUrl: string,
): string[] {
    const lines = ["", `#### ${code(capture.name)} (${capture.status})`];
    if (capture.stateChanges.length > 0) {
        lines.push("", "| state | before | after |", "| --- | --- | --- |");
        for (const change of capture.stateChanges.slice(0, MAX_STATE_ROWS)) {
            lines.push(`| ${code(change.path)} | ${code(change.before)} | ${code(change.after)} |`);
        }
        if (capture.stateChanges.length > MAX_STATE_ROWS) {
            lines.push(`| ...${capture.stateChanges.length - MAX_STATE_ROWS} more | | |`);
        }
    }
    const sides = SIDES.filter((side) => images.get(capture.name)?.includes(side));
    if (sides.length > 0) {
        const label = { base: "before", branch: "after" };
        const url = (side: string) => `${imageUrl}/${encodeURI(capture.name)}.${side}.png`;
        lines.push(
            "",
            `| ${sides.map((s) => label[s]).join(" | ")} |`,
            `| ${sides.map(() => "---").join(" | ")} |`,
            `| ${sides.map((s) => `<img src="${url(s)}" width="240">`).join(" | ")} |`,
        );
    }
    return lines;
}

function findImages(reportDir: string, captures: Capture[]): Map<string, string[]> {
    const images = new Map<string, string[]>();
    for (const { name } of captures) {
        const sides = SIDES.filter((side) =>
            hasImage(path.join(reportDir, "img", `${name}.${side}.png`)),
        );
        if (sides.length > 0) images.set(name, [...sides]);
    }
    return images;
}

const gh = (...args: string[]) => execFileSync("gh", args, { encoding: "utf8" }).trim();

function publishImages(
    repo: string,
    token: string,
    pr: string,
    runDir: string,
    reportDir: string,
    images: Map<string, string[]>,
): void {
    updateReportsBranch(repo, token, `e2e report for #${pr}`, (dir) => {
        const target = path.join(dir, `pr-${pr}`);
        const existed = fs.existsSync(target);
        fs.rmSync(target, { recursive: true, force: true });
        if (images.size === 0) return existed;

        for (const [name, sides] of images) {
            for (const side of sides) {
                const to = path.join(target, runDir, "img", `${name}.${side}.png`);
                fs.mkdirSync(path.dirname(to), { recursive: true });
                fs.copyFileSync(path.join(reportDir, "img", `${name}.${side}.png`), to);
            }
        }
        fs.writeFileSync(
            path.join(target, "meta.json"),
            JSON.stringify({ run: runDir, published: new Date().toISOString() }),
        );
        return true;
    });
}

// A comment that already exists is always brought up to date, a new one is created only on request.
function upsertComment(repo: string, pr: string, body: string, create: boolean): void {
    const existing = gh(
        "api",
        "--paginate",
        `repos/${repo}/issues/${pr}/comments`,
        "--jq",
        `.[] | select(.user.login == "github-actions[bot]" and (.body | contains("${MARKER}"))) | .id`,
    )
        .split("\n")
        .find(Boolean);

    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "e2e-comment-")), "body.md");
    fs.writeFileSync(file, body);
    if (existing) {
        gh(
            "api",
            "-X",
            "PATCH",
            `repos/${repo}/issues/comments/${existing}`,
            "-F",
            `body=@${file}`,
        );
    } else if (create) {
        gh("api", `repos/${repo}/issues/${pr}/comments`, "-F", `body=@${file}`);
    }
}

function main(): void {
    const renderIndex = process.argv.indexOf("--render");
    if (renderIndex >= 0) {
        const dir = path.resolve(process.argv[renderIndex + 1], "report");
        const summary = readSummary(dir);
        const images = findImages(dir, summary.captures);
        console.log(
            renderComment(
                summary,
                images,
                "0123456789",
                "https://example.test/run",
                "https://example.test/img",
            ),
        );
        return;
    }

    const env = (key: string) => process.env[key] ?? "";
    const [repo, token, runId, attempt, sha] = [
        "REPO",
        "GH_TOKEN",
        "RUN_ID",
        "RUN_ATTEMPT",
        "HEAD_SHA",
    ].map(env);
    const artifact = path.resolve(env("ARTIFACT_DIR"));
    const reportDir = path.join(artifact, "report");

    const pr = fs.readFileSync(path.join(artifact, "pr-number"), "utf8").trim();
    if (!/^\d+$/.test(pr)) throw new Error("pr-number is not a number");

    const [state, head] = gh("api", `repos/${repo}/pulls/${pr}`, "--jq", ".state, .head.sha").split(
        "\n",
    );
    if (state !== "open" || head !== sha) {
        console.log(`#${pr} is ${state} at ${head}, not ${sha}, so leaving it alone`);
        return;
    }

    const runUrl = `https://github.com/${repo}/actions/runs/${runId}`;
    if (!fs.existsSync(path.join(reportDir, "summary.json"))) {
        upsertComment(
            repo,
            pr,
            `${MARKER}\n### End-to-end testing report\n\nThe run for \`${sha.slice(0, SHORT_SHA)}\` produced no report. [Run](${runUrl})`,
            true,
        );
        return;
    }

    const summary = readSummary(reportDir);
    const images = summary.skipped
        ? new Map<string, string[]>()
        : findImages(reportDir, summary.captures);
    const runDir = `${runId}-${attempt}`;
    publishImages(repo, token, pr, runDir, reportDir, images);

    const imageUrl = `https://raw.githubusercontent.com/${repo}/${REPORTS_BRANCH}/pr-${pr}/${runDir}/img`;
    const worthSaying = summary.branchOk === false || summary.captures.length > 0;
    upsertComment(repo, pr, renderComment(summary, images, sha, runUrl, imageUrl), worthSaying);
}

if (import.meta.filename === path.resolve(process.argv[1] ?? "")) main();

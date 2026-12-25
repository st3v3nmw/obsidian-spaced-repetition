import * as fs from "fs";
import * as path from "path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export interface Capture {
    name: string;
    status: "changed" | "unchanged" | "new" | "removed";
    stateChanges: { path: string; before: string; after: string }[];
    pixels: "same" | "different" | "size" | "missing";
    diffPixels: number;
}

function flatten(
    value: unknown,
    prefix = "",
    out: Record<string, string> = {},
): Record<string, string> {
    if (value !== null && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
            flatten(child, prefix ? `${prefix}.${key}` : key, out);
        }
    } else {
        out[prefix] = JSON.stringify(value);
    }
    return out;
}

function listNames(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    return (fs.readdirSync(dir, { recursive: true }) as string[])
        .filter((file) => file.endsWith(".json"))
        .map((file) => file.slice(0, -".json".length));
}

function readJson(file: string): unknown {
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : undefined;
}

// Compares two capture folders and writes index.html plus the images that differ.
export function buildReport(baseDir: string, branchDir: string, outDir: string): Capture[] {
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(outDir, "img"), { recursive: true });

    const names = [...new Set([...listNames(baseDir), ...listNames(branchDir)])].sort();
    const captures: Capture[] = [];

    for (const name of names) {
        const before = readJson(path.join(baseDir, `${name}.json`));
        const after = readJson(path.join(branchDir, `${name}.json`));
        const capture: Capture = {
            name,
            status: "unchanged",
            stateChanges: [],
            pixels: "missing",
            diffPixels: 0,
        };

        if (before === undefined || after === undefined) {
            capture.status = before === undefined ? "new" : "removed";
            copyImage(baseDir, branchDir, outDir, name, before !== undefined, after !== undefined);
            captures.push(capture);
            continue;
        }

        const a = flatten(before);
        const b = flatten(after);
        for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
            if (a[key] !== b[key]) {
                capture.stateChanges.push({
                    path: key,
                    before: a[key] ?? "(absent)",
                    after: b[key] ?? "(absent)",
                });
            }
        }

        const basePng = path.join(baseDir, `${name}.png`);
        const branchPng = path.join(branchDir, `${name}.png`);
        if (fs.existsSync(basePng) && fs.existsSync(branchPng)) {
            const left = PNG.sync.read(fs.readFileSync(basePng));
            const right = PNG.sync.read(fs.readFileSync(branchPng));
            if (left.width !== right.width || left.height !== right.height) {
                capture.pixels = "size";
            } else {
                const diff = new PNG({ width: left.width, height: left.height });
                capture.diffPixels = pixelmatch(
                    left.data,
                    right.data,
                    diff.data,
                    left.width,
                    left.height,
                    { threshold: 0.1 },
                );
                capture.pixels = capture.diffPixels > 0 ? "different" : "same";
                if (capture.diffPixels > 0) {
                    fs.mkdirSync(path.dirname(path.join(outDir, "img", name)), { recursive: true });
                    fs.writeFileSync(
                        path.join(outDir, "img", `${name}.diff.png`),
                        PNG.sync.write(diff),
                    );
                }
            }
            if (capture.pixels !== "same") {
                copyImage(baseDir, branchDir, outDir, name, true, true);
            }
        }

        if (capture.stateChanges.length > 0 || ["different", "size"].includes(capture.pixels)) {
            capture.status = "changed";
        }
        captures.push(capture);
    }

    fs.writeFileSync(path.join(outDir, "index.html"), renderHtml(captures));
    return captures;
}

function copyImage(
    baseDir: string,
    branchDir: string,
    outDir: string,
    name: string,
    hasBase: boolean,
    hasBranch: boolean,
): void {
    for (const [side, dir, present] of [
        ["base", baseDir, hasBase],
        ["branch", branchDir, hasBranch],
    ] as const) {
        const source = path.join(dir, `${name}.png`);
        if (present && fs.existsSync(source)) {
            const target = path.join(outDir, "img", `${name}.${side}.png`);
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.copyFileSync(source, target);
        }
    }
}

const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function renderHtml(captures: Capture[]): string {
    const interesting = captures.filter((c) => c.status !== "unchanged");
    const unchanged = captures.filter((c) => c.status === "unchanged");

    const sections = interesting.map((c) => {
        const img = (side: string, label: string) =>
            `<figure><figcaption>${label}</figcaption><img src="img/${encodeURI(c.name)}.${side}.png" onerror="this.parentElement.remove()"></figure>`;
        const rows = c.stateChanges
            .map(
                (s) =>
                    `<tr><td>${escape(s.path)}</td><td>${escape(s.before)}</td><td>${escape(s.after)}</td></tr>`,
            )
            .join("");
        return `<section>
<h2>${escape(c.name)} <span class="${c.status}">${c.status}</span></h2>
${rows ? `<table><tr><th>state</th><th>before</th><th>after</th></tr>${rows}</table>` : ""}
${c.pixels === "different" ? `<p>${c.diffPixels} pixels differ</p>` : ""}
${c.pixels === "size" ? "<p>screenshot size changed</p>" : ""}
<div class="images">${img("base", "before")}${img("branch", "after")}${c.pixels === "different" ? img("diff", "diff") : ""}</div>
</section>`;
    });

    return `<!doctype html><meta charset="utf-8"><title>E2E compare</title>
<style>
body{font:14px system-ui;margin:2rem;background:#fafafa;color:#222}
section{background:#fff;border:1px solid #ddd;border-radius:6px;padding:1rem;margin-bottom:1.5rem}
h2{font-size:16px;margin:0 0 .5rem}
.changed{color:#b45309}.new{color:#15803d}.removed{color:#b91c1c}
table{border-collapse:collapse;margin:.5rem 0}td,th{border:1px solid #ddd;padding:2px 8px;text-align:left;font-family:monospace;font-size:12px}
.images{display:flex;gap:1rem;flex-wrap:wrap}figure{margin:0}figcaption{color:#666;font-size:12px}
img{max-width:420px;border:1px solid #ddd}
</style>
<h1>E2E compare</h1>
<p>${interesting.length} of ${captures.length} captures differ.</p>
${sections.join("\n")}
<details><summary>${unchanged.length} unchanged</summary><ul>${unchanged
        .map((c) => `<li>${escape(c.name)}</li>`)
        .join("")}</ul></details>`;
}

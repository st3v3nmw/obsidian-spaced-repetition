import { browser } from "@wdio/globals";
import * as fs from "fs";
import { SourceMap } from "node:module";
import * as path from "path";

const PLUGIN_SCRIPT = "plugin:obsidian-spaced-repetition";
const PROBE_LINES = 8;
const LOCATE_CHARS = 200;

async function cdp(cmd: string, params: object = {}): Promise<any> {
    const { hostname, port, path: base } = browser.options as any;
    const url = new URL(
        `session/${browser.sessionId}/goog/cdp/execute`,
        `http://${hostname}:${port}${base ?? "/"}`,
    );
    const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cmd, params }),
    });
    const body: any = await response.json();
    if (body.value?.error) throw new Error(`${cmd}: ${JSON.stringify(body.value)}`);
    return body.value;
}

export const coverageEnabled = () => Boolean(process.env.E2E_COVERAGE_DIR);
export const currentSpec = () => process.env.E2E_COVERAGE_SPEC ?? "unknown";

// Obsidian drops the inline source map before it runs the plugin, so it is read from the build.
function readBuild(): { code: string; map: any } {
    const text = fs.readFileSync(
        path.join(process.env.E2E_PLUGIN_DIR || "build/e2e-plugin", "main.js"),
        "utf8",
    );
    const marker = "//# sourceMappingURL=data:application/json;base64,";
    const at = text.lastIndexOf(marker);
    const map = JSON.parse(Buffer.from(text.slice(at + marker.length).trim(), "base64").toString());
    return { code: text.slice(0, at), map };
}

interface Position {
    line: number;
    column: number;
}

// A method has no mapping at its own name, so probe the ends of its first lines for one.
function originalFile(
    map: SourceMap,
    lineStarts: number[],
    start: Position,
    end: Position,
): string | undefined {
    for (let line = start.line; line <= Math.min(end.line, start.line + PROBE_LINES); line++) {
        const lineEnd = (lineStarts[line + 1] ?? lineStarts[line]) - lineStarts[line] - 1;
        const entry = map.findEntry(line, Math.max(lineEnd, 0)) as {
            generatedLine?: number;
            generatedColumn?: number;
            originalSource?: string;
        };
        const inside =
            entry.generatedLine !== undefined &&
            (entry.generatedLine > start.line ||
                (entry.generatedLine === start.line && entry.generatedColumn! >= start.column));
        if (inside) return entry.originalSource?.replace(/^(\.\.\/)+/, "");
    }
    return undefined;
}

// Loading is left out because counting starts after it.
export async function startCoverage(): Promise<void> {
    if (!coverageEnabled()) return;
    await cdp("Profiler.enable");
    await cdp("Debugger.enable");
    await cdp("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
}

export async function saveCoverage(spec: string): Promise<void> {
    const dir = process.env.E2E_COVERAGE_DIR;
    if (!dir) return;
    const { result } = await cdp("Profiler.takePreciseCoverage");
    const found: Record<string, number> = {};
    const built = readBuild();
    const map = new SourceMap(built.map);

    for (const script of result.filter((r: any) => r.url === PLUGIN_SCRIPT)) {
        const { scriptSource: source } = await cdp("Debugger.getScriptSource", {
            scriptId: script.scriptId,
        });
        const offset = source.indexOf(built.code.slice(0, LOCATE_CHARS));
        if (offset < 0) continue;

        const lineStarts = [0];
        for (let i = source.indexOf("\n"); i >= 0; i = source.indexOf("\n", i + 1))
            lineStarts.push(i + 1);
        const position = (offset: number) => {
            let low = 0;
            let high = lineStarts.length - 1;
            while (low < high) {
                const mid = (low + high + 1) >> 1;
                if (lineStarts[mid] <= offset) low = mid;
                else high = mid - 1;
            }
            return { line: low, column: offset - lineStarts[low] };
        };

        for (const fn of script.functions) {
            const [whole] = fn.ranges;
            if (!whole || whole.count === 0) continue;
            const start = position(whole.startOffset - offset);
            const end = position(whole.endOffset - offset);
            const file = originalFile(map, lineStarts, start, end);
            if (file?.startsWith("src/")) found[file] = (found[file] ?? 0) + 1;
        }
    }

    const file = path.join(dir, `${spec}.json`);
    fs.mkdirSync(dir, { recursive: true });
    const before = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
    for (const [name, count] of Object.entries(found)) before[name] = (before[name] ?? 0) + count;
    fs.writeFileSync(file, JSON.stringify(before, null, 2));
}

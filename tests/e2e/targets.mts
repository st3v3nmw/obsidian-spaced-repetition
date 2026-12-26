import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

// node targets.mts [--base <ref>] prints GITHUB_OUTPUT lines with the specs a change needs.
// node targets.mts --check verifies targets.json and coverage-map.json.
interface Rule {
    why?: string;
    paths: string[];
    specs: string[] | "all" | "smoke";
}

const SPEC_DIR = "tests/e2e/specs";
const MAX_NAMED_FILES = 3;
const readJson = (name: string) =>
    JSON.parse(fs.readFileSync(path.join(import.meta.dirname, name), "utf8"));
const { rules, smoke } = readJson("targets.json") as { rules: Rule[]; smoke: string[] };
const coverage: Record<string, string[]> = readJson("coverage-map.json");

const allSpecs = fs
    .readdirSync(SPEC_DIR)
    .filter((file) => file.endsWith(".e2e.ts"))
    .map((file) => file.slice(0, -".e2e.ts".length))
    .sort();

function globToRegExp(glob: string): RegExp {
    let source = "";
    for (let i = 0; i < glob.length; i++) {
        const char = glob[i];
        if (glob.startsWith("**/", i)) {
            source += "(?:.*/)?";
            i += 2;
        } else if (glob.startsWith("**", i)) {
            source += ".*";
            i += 1;
        } else if (char === "*") {
            source += "[^/]*";
        } else {
            source += char.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
        }
    }
    return new RegExp(`^${source}$`);
}

const matchers = rules.map((rule) => ({ rule, patterns: rule.paths.map(globToRegExp) }));

export interface Selection {
    all: boolean;
    specs: string[];
    reason: string;
    unmapped: string[];
}

function runnersOf(file: string): string[] {
    if (!file.endsWith(".css")) return coverage[file] ?? [];
    const base = file.slice(0, -".css".length);
    const sibling = [`${base}.tsx`, `${base}.ts`].find((candidate) => coverage[candidate]);
    if (sibling) return coverage[sibling];
    const dir = path.dirname(file);
    return Object.keys(coverage)
        .filter((candidate) => path.dirname(candidate) === dir)
        .flatMap((candidate) => coverage[candidate]);
}

export function selectSpecs(changed: string[]): Selection {
    const specs = new Set<string>();
    const unmapped: string[] = [];
    let relevant = false;
    const everything = (reason: string): Selection => ({
        all: true,
        specs: allSpecs,
        reason,
        unmapped,
    });

    for (const file of changed) {
        const own = file.match(/^tests\/e2e\/specs\/(.+)\.e2e\.ts$/)?.[1];
        if (own) {
            if (allSpecs.includes(own)) specs.add(own);
            relevant = true;
            continue;
        }
        const hits = matchers.filter(({ patterns }) => patterns.some((p) => p.test(file)));
        const ruled = hits.flatMap(({ rule }) => (Array.isArray(rule.specs) ? rule.specs : []));
        const smokeOnly = hits.some(({ rule }) => rule.specs === "smoke");
        const shared = hits.find(({ rule }) => rule.specs === "all");
        if (shared) return everything(`${file} is ${shared.rule.why ?? "shared"}`);

        const runners = runnersOf(file);
        if (hits.length === 0 && runners.length === 0) unmapped.push(file);
        if (ruled.length > 0 || runners.length > 0 || smokeOnly || hits.length === 0)
            relevant = true;
        [...ruled, ...runners].forEach((spec) => specs.add(spec));
    }
    if (relevant) smoke.forEach((spec) => specs.add(spec));
    return {
        all: false,
        specs: [...specs].filter((spec) => allSpecs.includes(spec)).sort(),
        reason: "only mapped files changed",
        unmapped,
    };
}

function check(): string[] {
    const problems: string[] = [];
    const tracked = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"])
        .toString()
        .split("\n")
        .filter(Boolean);
    const known = (spec: string, where: string) => {
        if (!allSpecs.includes(spec)) problems.push(`${where} names a missing spec "${spec}"`);
    };

    smoke.forEach((spec) => known(spec, "smoke"));
    for (const { rule, patterns } of matchers) {
        const listed = Array.isArray(rule.specs) ? rule.specs : [];
        listed.forEach((spec) => known(spec, "a rule"));
        if (Array.isArray(rule.specs) && listed.length === 0) continue;
        rule.paths.forEach((glob, i) => {
            if (!tracked.some((file) => patterns[i].test(file))) {
                problems.push(`"${glob}" matches no tracked file`);
            }
        });
    }
    for (const [file, specs] of Object.entries(coverage)) {
        if (!tracked.includes(file))
            problems.push(`coverage-map.json lists ${file}, which is gone`);
        specs.forEach((spec) => known(spec, "coverage-map.json"));
    }
    if (problems.some((p) => p.startsWith("coverage-map.json"))) {
        problems.push("run pnpm e2e:coverage to regenerate coverage-map.json");
    }
    return problems;
}

function main(): void {
    const args = process.argv.slice(2);
    if (args.includes("--check")) {
        const problems = check();
        problems.forEach((problem) => console.error(problem));
        if (problems.length > 0) process.exit(1);
        console.log(`targets.json is consistent: ${rules.length} rules, ${allSpecs.length} specs`);
        return;
    }

    const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "origin/main";
    const changed = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`])
        .toString()
        .split("\n")
        .filter(Boolean);
    const { all, specs, reason, unmapped } = selectSpecs(changed);

    const summary = (
        all
            ? `all ${allSpecs.length} specs (${reason})`
            : specs.length === 0
              ? "no specs"
              : `${specs.length} of ${allSpecs.length} specs`
    ).replace(/[\r\n]+/g, " ");
    const note =
        unmapped.length > 0
            ? `${summary}, no coverage data for ${unmapped.slice(0, MAX_NAMED_FILES).join(", ")}${unmapped.length > MAX_NAMED_FILES ? " and more" : ""}`
            : summary;
    console.error(`${changed.length} changed files: ${note}`);
    for (const file of unmapped) {
        console.error(
            `::warning file=${file}::Not in targets.json or coverage-map.json, so only the smoke specs cover it. Run pnpm e2e:coverage.`,
        );
    }

    console.log(`run=${specs.length > 0}`);
    console.log(`spec=${all ? "" : specs.map((spec) => `${SPEC_DIR}/${spec}.e2e.ts`).join(",")}`);
    console.log(`summary=${note.replace(/[\r\n]+/g, " ")}`);
}

if (import.meta.filename === path.resolve(process.argv[1] ?? "")) main();

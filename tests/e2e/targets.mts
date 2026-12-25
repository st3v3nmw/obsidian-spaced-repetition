import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

// node targets.mts [--base <ref>] prints GITHUB_OUTPUT lines with the specs a change needs.
// node targets.mts --check verifies targets.json. A file no rule covers runs every spec.
interface Rule {
    why?: string;
    paths: string[];
    specs: string[] | "all";
}

const SPEC_DIR = "tests/e2e/specs";
const rules: Rule[] = JSON.parse(
    fs.readFileSync(path.join(import.meta.dirname, "targets.json"), "utf8"),
).rules;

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
}

export function selectSpecs(changed: string[]): Selection {
    const specs = new Set<string>();
    for (const file of changed) {
        const own = file.match(/^tests\/e2e\/specs\/(.+)\.e2e\.ts$/)?.[1];
        if (own) {
            if (allSpecs.includes(own)) specs.add(own);
            continue;
        }
        const hits = matchers.filter(({ patterns }) => patterns.some((p) => p.test(file)));
        if (hits.length === 0) return { all: true, specs: allSpecs, reason: `${file} is unmapped` };
        for (const { rule } of hits) {
            if (rule.specs === "all") {
                return { all: true, specs: allSpecs, reason: `${file} is ${rule.why ?? "shared"}` };
            }
            rule.specs.forEach((spec) => specs.add(spec));
        }
    }
    return { all: false, specs: [...specs].sort(), reason: "only mapped files changed" };
}

function check(): string[] {
    const problems: string[] = [];
    const tracked = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"])
        .toString()
        .split("\n")
        .filter(Boolean);
    const reachable = new Set<string>();

    for (const { rule, patterns } of matchers) {
        const listed = rule.specs === "all" ? [] : rule.specs;
        for (const spec of listed) {
            if (!allSpecs.includes(spec)) problems.push(`rule names a missing spec "${spec}"`);
            reachable.add(spec);
        }
        if (listed.length === 0 && rule.specs !== "all") continue;
        rule.paths.forEach((glob, i) => {
            if (!tracked.some((file) => patterns[i].test(file))) {
                problems.push(`"${glob}" matches no tracked file`);
            }
        });
    }
    for (const spec of allSpecs) {
        if (!reachable.has(spec)) problems.push(`no rule runs "${spec}" for a source change`);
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
    const { all, specs, reason } = selectSpecs(changed);

    const summary = (
        all
            ? `all ${allSpecs.length} specs (${reason})`
            : specs.length === 0
              ? "no specs"
              : `${specs.length} of ${allSpecs.length} specs`
    ).replace(/[\r\n]+/g, " ");
    console.error(`${changed.length} changed files: ${summary}`);

    console.log(`run=${specs.length > 0}`);
    console.log(`spec=${all ? "" : specs.map((spec) => `${SPEC_DIR}/${spec}.e2e.ts`).join(",")}`);
    console.log(`summary=${summary}`);
}

if (import.meta.filename === path.resolve(process.argv[1] ?? "")) main();

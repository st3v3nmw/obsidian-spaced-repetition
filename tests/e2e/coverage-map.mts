import { spawnSync } from "child_process";
import * as fs from "fs";
import * as path from "path";
import prettier from "prettier";

// Runs every spec with coverage on and writes coverage-map.json. --aggregate-only skips the run.
const dir = path.join("build", "e2e-coverage");
const output = path.join(import.meta.dirname, "coverage-map.json");

if (!process.argv.includes("--aggregate-only")) {
    fs.rmSync(dir, { recursive: true, force: true });
    const result = spawnSync("pnpm", ["test:e2e"], {
        stdio: "inherit",
        env: { ...process.env, E2E_COVERAGE_DIR: dir },
    });
    if (result.status !== 0) process.exit(result.status ?? 1);
}

const specsByFile: Record<string, Set<string>> = {};
for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".json"))) {
    const spec = name.replace(/(\.mobile)?\.json$/, "");
    const files = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    for (const file of Object.keys(files).filter((f) => fs.existsSync(f))) {
        (specsByFile[file] ??= new Set()).add(spec);
    }
}

const map = Object.fromEntries(
    Object.keys(specsByFile)
        .sort()
        .map((file) => [file, [...specsByFile[file]].sort()]),
);
fs.writeFileSync(
    output,
    await prettier.format(JSON.stringify(map), {
        ...(await prettier.resolveConfig(output)),
        filepath: output,
    }),
);
console.log(`${Object.keys(map).length} source files mapped to specs in ${output}`);

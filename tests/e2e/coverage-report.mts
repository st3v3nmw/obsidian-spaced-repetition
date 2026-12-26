import { spawnSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

// Runs every spec with coverage on and lists the source files no spec runs. --report-only skips the run.
const dir = path.join("build", "e2e-coverage");

if (!process.argv.includes("--report-only")) {
    fs.rmSync(dir, { recursive: true, force: true });
    const result = spawnSync("pnpm", ["test:e2e"], {
        stdio: "inherit",
        env: { ...process.env, E2E_COVERAGE_DIR: dir },
    });
    if (result.status !== 0) process.exit(result.status ?? 1);
}

const executed = new Set<string>();
for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".json"))) {
    Object.keys(JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"))).forEach((file) =>
        executed.add(file),
    );
}

const sources = (fs.readdirSync("src", { recursive: true }) as string[])
    .filter((file) => /\.tsx?$/.test(file) && !file.startsWith(`lang${path.sep}locale`))
    .map((file) => path.posix.join("src", file.split(path.sep).join("/")))
    .sort();
const missing = sources.filter((file) => !executed.has(file));

console.log(`${executed.size} of ${sources.length} source files run in at least one spec.`);
console.log(`No spec runs these ${missing.length}:\n${missing.map((f) => `  ${f}`).join("\n")}`);

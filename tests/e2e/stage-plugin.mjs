import fs from "fs";
import path from "path";
import process from "process";

// Usage: node stage-plugin.mjs [sourceRoot] [outDir]. A base checkout can be staged beside the branch.
const [root = ".", out = path.join("build", "e2e-plugin")] = process.argv.slice(2);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of ["build/main.js", "manifest.json", "styles.css"]) {
    fs.copyFileSync(path.join(root, file), path.join(out, path.basename(file)));
}

import fs from "fs";
import path from "path";

const out = path.join("build", "e2e-plugin");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of ["build/main.js", "manifest.json", "styles.css"]) {
    fs.copyFileSync(file, path.join(out, path.basename(file)));
}

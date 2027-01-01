import console from "console";
import esbuild from "esbuild";
import fs from "fs";
import { builtinModules } from "node:module";
import path from "path";
import prettier from "prettier";
import process from "process";
import { gzipSync } from "zlib";

const prod = process.argv[2] === "production";

// The published plugin expects CSS at the repository root, not under build/.
// We also normalize the generated stylesheet through Prettier so CI does not
// fail on formatting differences introduced by the bundler output.
const moveToRootPlugin = {
    name: "move-to-root",
    setup(build) {
        build.onEnd(async (_) => {
            const cssFile = path.join("build", "main.css");
            const targetFile = "styles.css";

            if (fs.existsSync(cssFile)) {
                let contents = fs.readFileSync(cssFile, "utf8");
                // Remove source map comment
                contents = contents.replace(/\/\*#\s*sourceMappingURL=.*?\*\/\s*$/s, "");
                contents = await prettier.format(contents, { filepath: targetFile });
                fs.writeFileSync(targetFile, contents);
                fs.rmSync(cssFile);

                console.log(`✓ CSS bundled to ${targetFile}`);
            }
        });
    },
};

// "gzip:<module>" imports a file as gzip compressed bytes. Obsidian only installs main.js, so the WebAssembly module of
// the FSRS optimizer has to be a part of it.
const gzipPlugin = {
    name: "gzip",
    setup(build) {
        build.onResolve({ filter: /^gzip:/ }, async (args) => {
            const { path, errors } = await build.resolve(args.path.slice("gzip:".length), {
                kind: args.kind,
                resolveDir: args.resolveDir,
            });
            return { path, errors, namespace: "gzip" };
        });
        build.onLoad({ filter: /.*/, namespace: "gzip" }, (args) => ({
            contents: gzipSync(fs.readFileSync(args.path), { level: 9 }),
            loader: "binary",
        }));
    },
};

// "inline-worker:<file>" imports the bundled code of a web worker as text
const inlineWorkerPlugin = {
    name: "inline-worker",
    setup(build) {
        build.onResolve({ filter: /^inline-worker:/ }, (args) => ({
            path: path.join(args.resolveDir, args.path.slice("inline-worker:".length)),
            namespace: "inline-worker",
        }));
        build.onLoad({ filter: /.*/, namespace: "inline-worker" }, async (args) => {
            const result = await esbuild.build({
                entryPoints: [args.path],
                bundle: true,
                format: "iife",
                target: "es2022",
                minify: true,
                write: false,
                metafile: true,
                plugins: [gzipPlugin],
            });
            return {
                contents: result.outputFiles[0].text,
                loader: "text",
                watchFiles: Object.keys(result.metafile.inputs)
                    .filter((input) => fs.existsSync(input))
                    .map((input) => path.resolve(input)),
            };
        });
    },
};

const context = await esbuild.context({
    entryPoints: ["src/main.ts"],
    bundle: true,
    external: ["obsidian", "electron", ...builtinModules],
    format: "cjs",
    target: "es2018",
    logLevel: "info",
    sourcemap: "inline",
    sourcesContent: !prod,
    treeShaking: true,
    outfile: "build/main.js",
    loader: {
        ".css": "css",
    },
    plugins: [moveToRootPlugin, inlineWorkerPlugin],
});

if (prod) {
    try {
        // Production mode must await rebuild/dispose so async post-processing of
        // styles.css has finished before the process exits.
        await context.rebuild();
    } catch {
        process.exit(1);
    } finally {
        await context.dispose();
    }
} else {
    context.watch().catch(() => process.exit(1));
}

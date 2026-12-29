import * as fs from "fs";
import * as path from "path";

import { DEFAULT_SETTINGS } from "src/data/settings";
import en from "src/lang/locale/en";

const REPO_ROOT = path.resolve(__dirname, "../../..");
const DOCS_DIR = path.join(REPO_ROOT, "docs");
const SRC_DIR = path.join(REPO_ROOT, "src");
const SETTINGS_PAGES_DIR = path.join(
    SRC_DIR,
    "ui/obsidian-ui-components/content-container/settings-page",
);
const DOCS_URL_PREFIX = "https://stephenmwangi.com/obsidian-spaced-repetition/";

const NON_USER_SETTING_KEYS = new Set<string>([
    // Deprecated keys cleared by upgradeSettings()
    "randomizeCardOrder",
    "editLaterTag",
    "disableFileMenuReviewOptions",
    "showRibbonIcon",
    // Hidden/unfinished data-store keys
    "dataStore",
    "scheduleDataVaultLocation",
]);

const NON_SETTING_NAMES = new Set<string>([
    "Flashcard algorithm scope",
    "Schedule data location in vault",
]);

function walkFiles(dir: string): string[] {
    const results: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...walkFiles(fullPath));
        } else {
            results.push(fullPath);
        }
    }
    return results;
}

function stripComments(source: string): string {
    return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function slugifyHeading(rawHeading: string): string {
    const explicit = rawHeading.match(/\{\s*#([a-z0-9_-]+)\s*\}\s*$/i);
    if (explicit) {
        return explicit[1];
    }
    return rawHeading
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

function extractHeadingAnchors(markdown: string): Set<string> {
    const anchors = new Set<string>();
    const counts = new Map<string, number>();
    let inCodeBlock = false;
    for (const line of markdown.split("\n")) {
        if (line.trimStart().startsWith("```")) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) {
            continue;
        }
        const match = line.match(/^#{1,6}\s+(.+)$/);
        if (!match) {
            continue;
        }
        const base = slugifyHeading(match[1]);
        const seen = counts.get(base) ?? 0;
        counts.set(base, seen + 1);
        anchors.add(seen === 0 ? base : `${base}_${seen}`);
    }
    return anchors;
}

describe("Documentation integrity", () => {
    test("every hardcoded documentation URL in src/ resolves to an existing doc page and anchor", () => {
        const foundUrls: Array<{ file: string; url: string }> = [];
        for (const file of walkFiles(SRC_DIR)) {
            const content = fs.readFileSync(file, "utf-8");
            const matches = content.matchAll(
                /https:\/\/stephenmwangi\.com\/obsidian-spaced-repetition\/[^\s"'`)]*/g,
            );
            for (const match of matches) {
                foundUrls.push({
                    file: path.relative(REPO_ROOT, file),
                    url: match[0].replace(/[.,;)]+$/, ""),
                });
            }
        }

        expect(foundUrls.length).toBeGreaterThan(0);

        for (const { file, url } of foundUrls) {
            const remainder = url.slice(DOCS_URL_PREFIX.length);
            const [rawPage, anchor] = remainder.split("#", 2);
            const normalizedPage = rawPage.replace(/^\/+|\/+$/g, "");
            const docPath =
                normalizedPage.length === 0
                    ? path.join(DOCS_DIR, "index.md")
                    : path.join(DOCS_DIR, `${normalizedPage}.md`);

            expect(fs.existsSync(docPath), `${file} links to missing doc page ${url}`).toBe(true);

            if (anchor) {
                const anchors = extractHeadingAnchors(fs.readFileSync(docPath, "utf-8"));
                expect(
                    anchors.has(anchor),
                    `${file} links to missing anchor #${anchor} in ${path.relative(REPO_ROOT, docPath)}`,
                ).toBe(true);
            }
        }
    });

    test("every UI-exposed setting is documented in docs/user-options.md", () => {
        const userOptions = fs.readFileSync(path.join(DOCS_DIR, "user-options.md"), "utf-8");
        const normalizedDocs = userOptions.replace(/`/g, "");

        const pageFiles = fs
            .readdirSync(SETTINGS_PAGES_DIR)
            .filter((name) => name.endsWith(".tsx"))
            .map((name) => path.join(SETTINGS_PAGES_DIR, name));

        const referencedSettingKeys = new Set<string>();
        const uiSettingLabels: Array<{ file: string; label: string }> = [];
        const localeRecord = en as unknown as Record<string, string>;

        for (const file of pageFiles) {
            const code = stripComments(fs.readFileSync(file, "utf-8"));
            for (const keyMatch of code.matchAll(/settings\.([a-zA-Z0-9_]+)/g)) {
                referencedSettingKeys.add(keyMatch[1]);
            }

            for (const nameMatch of code.matchAll(/\.setName\(\s*([^)]+)\)/g)) {
                const expr = nameMatch[1].trim();
                const localeKeyMatch = expr.match(/^t\(\s*"([A-Z0-9_]+)"\s*\)$/);
                if (localeKeyMatch) {
                    const label = localeRecord[localeKeyMatch[1]];
                    if (label) {
                        uiSettingLabels.push({ file: path.basename(file), label });
                    }
                    continue;
                }
                const literalMatch = expr.match(/^"([^"]+)"$/);
                if (literalMatch && !NON_SETTING_NAMES.has(literalMatch[1])) {
                    uiSettingLabels.push({ file: path.basename(file), label: literalMatch[1] });
                }
            }
        }

        for (const settingKey of Object.keys(DEFAULT_SETTINGS)) {
            const isAccountedFor =
                referencedSettingKeys.has(settingKey) || NON_USER_SETTING_KEYS.has(settingKey);
            expect(
                isAccountedFor,
                `DEFAULT_SETTINGS.${settingKey} is neither rendered on a settings page nor listed in NON_USER_SETTING_KEYS`,
            ).toBe(true);
        }

        expect(uiSettingLabels.length).toBeGreaterThan(0);

        for (const { file, label } of uiSettingLabels) {
            const shortLabel = label.replace(/\s*\(e\.g\.[^)]*\)\s*$/, "");
            const documented =
                normalizedDocs.includes(label) || normalizedDocs.includes(shortLabel);
            expect(
                documented,
                `Setting "${label}" from ${file} is missing from docs/user-options.md`,
            ).toBe(true);
        }
    });

    test("every registered plugin command is documented in docs/plugin-commands.md", () => {
        const pluginCommandsDoc = fs.readFileSync(
            path.join(DOCS_DIR, "plugin-commands.md"),
            "utf-8",
        );
        const commandManagerSrc = stripComments(
            fs.readFileSync(path.join(SRC_DIR, "command-manager.ts"), "utf-8"),
        );
        const localeRecord = en as unknown as Record<string, string>;

        const difficultyById: Record<string, string> = {
            "srs-card-review-again": "Again",
            "srs-card-review-hard": "Hard",
            "srs-card-review-good": "Good",
            "srs-card-review-easy": "Easy",
            "srs-note-review-easy": "Easy",
            "srs-note-review-good": "Good",
            "srs-note-review-hard": "Hard",
        };

        const commandMatches = [
            ...commandManagerSrc.matchAll(
                /addCommand\(\{\s*id:\s*"([^"]+)",\s*name:\s*t\(\s*"([A-Z0-9_]+)"/g,
            ),
        ];

        expect(commandMatches.length).toBeGreaterThan(0);

        for (const match of commandMatches) {
            const id = match[1];
            const localeKey = match[2];
            let name = localeRecord[localeKey];
            if (id in difficultyById) {
                name = name.replace("${difficulty}", difficultyById[id]);
            }
            const fullCommandName = `Spaced Repetition: ${name}`;
            expect(
                pluginCommandsDoc.includes(fullCommandName),
                `Command "${fullCommandName}" (${id}) is missing from docs/plugin-commands.md`,
            ).toBe(true);
        }
    });
});

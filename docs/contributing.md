# Contributing

First off, thanks for wanting to contribute to the Spaced Repetition plugin!

---

## Bug Reports & Feature Requests

- Check the [roadmap](https://github.com/users/st3v3nmw/projects/6) for planned features and fixes.
- Ask questions or discuss ideas in [GitHub Discussions](https://github.com/st3v3nmw/obsidian-spaced-repetition/discussions/).
- Open a bug report or feature request in [GitHub Issues](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/).

### Collecting Debug Logs

When reporting a bug, including logs helps reproduce the problem quickly:

1. Open **Settings > Spaced Repetition** and scroll to **Logging**.
2. Turn on **Show the scheduler's debugging information on the developer console** and/or **Show the parser's debugging information on the developer console**.
3. Reproduce the issue, then open Obsidian's developer console (`Ctrl+Shift+I` on Windows/Linux, `Cmd+Option+I` on macOS) or click **Copy** next to **Debug Log**.
4. Include the relevant log output, your Obsidian and plugin versions, your algorithm (`SM-2-OSR` or `FSRS`), and a minimal example note in your issue.

---

## Translating

The plugin interface has been translated into the following languages by the Obsidian community 😄:

| | |
| --- | --- |
| Arabic / العربية | Japanese / 日本語 |
| Chinese (Simplified) / 简体中文 | Korean / 한국어 |
| Chinese (Traditional) / 繁體中文 | Polish / Polski |
| Czech / čeština | Portuguese (Brazil) / Português do Brasil |
| Dutch / Nederlands | Russian / русский |
| French / français | Spanish / Español |
| German / Deutsch | Turkish / Türkçe |
| Hebrew / עברית | Ukrainian / Українська |
| Italian / Italiano | |

### Steps

1. Fork the [repository](https://github.com/st3v3nmw/obsidian-spaced-repetition).
2. Open the matching file under `src/lang/locale/` (named by [IETF language tag](https://en.wikipedia.org/wiki/IETF_language_tag), such as `fr.ts` or `sw.ts`), or create a new one matching `src/lang/locale/en.ts`.
3. Spread `...en` so any untranslated keys fall back to English, set `language` and `languageName`, and translate the string values on the right side of each key.
4. If you created a brand-new locale file that is not already registered, import it and add it to `localeMap` in `src/lang/locale-manager.ts`.
5. Run `pnpm lint` and `pnpm test`, then open a pull request with a Conventional Commit title (for example, `feat: update French translation`).

### Example

Sample `en.ts`:

```typescript
// English

import { IBaseLocale } from "src/lang/base-locale";

const en: IBaseLocale = {
    language: "en",
    languageName: "English",
    EASY: "Easy",
    SHOW_ANSWER: "Show Answer",
    DAYS_STR_IVL: "${interval} day(s)",
    CHECK_ALGORITHM_WIKI:
        'For more information, check the <a href="${algoUrl}">algorithm details</a>.',
};

export default en;
```

Equivalent `sw.ts`:

```typescript
// Swahili

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const sw: IBaseLocale = {
    ...en,
    language: "sw",
    languageName: "Kiswahili",
    EASY: "Rahisi",
    SHOW_ANSWER: "Onyesha Jibu",
    DAYS_STR_IVL: "Siku ${interval}",
    CHECK_ALGORITHM_WIKI:
        'Kwa habari zaidi, angalia <a href="${algoUrl}">maelezo ya algorithm</a>.',
};

export default sw;
```

Keep `${variable}` placeholders and HTML tags intact. Only translate the readable text around them.

---

## Code

### Prerequisites and Local Setup

- **Node.js 24** and **pnpm** (`>= 11.6.0`).
- Install dependencies with `pnpm install`.
- Run `pnpm dev` to watch files and rebuild `build/main.js` and `styles.css` automatically.

To test inside a local Obsidian vault, symlink the build output into your vault's plugin folder (optionally paired with the [Hot Reload plugin](https://github.com/pjeby/hot-reload)):

```bash
rm -f /path/to/vault/.obsidian/plugins/obsidian-spaced-repetition/{main.js,manifest.json,styles.css}
ln -s /path/to/obsidian-spaced-repetition/build/main.js /path/to/vault/.obsidian/plugins/obsidian-spaced-repetition/main.js
ln -s /path/to/obsidian-spaced-repetition/manifest.json /path/to/vault/.obsidian/plugins/obsidian-spaced-repetition/manifest.json
ln -s /path/to/obsidian-spaced-repetition/styles.css /path/to/vault/.obsidian/plugins/obsidian-spaced-repetition/styles.css
```

### Common Scripts

| Command | What It Does |
| --- | --- |
| `pnpm dev` | Watches source files and rebuilds the plugin on change. |
| `pnpm build` | Type-checks with `tsc` and builds production output. |
| `pnpm test` | Runs the Jest unit test suite and checks coverage thresholds. |
| `pnpm lint` | Checks formatting with Prettier and linting with ESLint. |
| `pnpm format` | Auto-formats with Prettier and fixes auto-fixable ESLint issues. |
| `pnpm validate` | Runs `format`, `lint`, and `test`. |
| `pnpm test:e2e` | Runs the WebdriverIO end-to-end test suite in Obsidian. |
| `pnpm e2e:compare` | Runs E2E specs against `origin/main` and your branch and builds a visual diff report. |
| `pnpm docs:screenshots` | Regenerates light and dark documentation screenshots in `docs/assets/`. |

### Codebase Overview

- `src/data/`: plugin data, settings (`settings.ts`), vault sync (`core.ts`), data stores, card/deck/file data structures, and `constants.ts`.
- `src/note/`: note loading, question/schedule parsing, note review queue, and next-note selection.
- `src/parser.ts`: Markdown flashcard parser.
- `src/scheduling/`: SM-2-OSR and FSRS algorithms, review sequencer, load-balancing histogram, and review reminders.
- `src/ui/`: modal view, tab view, deck list, card view, Notes Review Queue sidebar, status bar, and settings/statistics pages.
- `src/lang/`: locale manager and translation files.
- `src/utils/`: date handling, math span splitting, Markdown rendering, and string helpers.

### Code Style and Pull Requests

`eslint.config.mjs` and `.github/workflows/pr.yml` enforce several conventions automatically:

- Use kebab-case for file names (`my-helper.ts`).
- Keep imports sorted (`simple-import-sort`). Inside `src/`, always use absolute `src/...` imports instead of relative `./` or `../` paths.
- Inside `src/`, avoid `document` (use `activeDocument`), `innerHTML`, `insertAdjacent*`, and direct `element.style =` assignments (use CSS classes or Obsidian's `setCssProps`).
- Prefer `const` over `let`, never use `var`, use strict equality (`===` / `!==`), and type nullable values explicitly (`| null` or `| undefined`).
- Pull request titles must follow [Conventional Commits](https://www.conventionalcommits.org/) (for example, `feat: ...`, `fix: ...`, `docs: ...`, `test: ...`, `ci: ...`, `chore: ...`).
- Update `docs/` when changing user-facing behavior, settings, or commands.

### UI Changes

- Keep UI code in `src/ui/` and put component CSS in a matching `.css` file next to the `.tsx` component.
- To test emulated mobile layouts locally, you can temporarily set `DEBUG_MODE_ENABLED = true` in `src/data/constants.ts`. Revert it to `false` before committing (`tests/unit/ui/disable-debug-mode.test.ts` fails if it is left enabled).
- You can toggle Obsidian's mobile emulation from the developer console:

```js
this.app.emulateMobile(true);
this.app.emulateMobile(false);
this.app.emulateMobile(!this.app.isMobile);
```

- Test UI changes across desktop, mobile portrait and landscape, tablet portrait and landscape, both Modal View and Tab View, and different modal width/height percentages.

### Unit Tests

Unit tests use [Jest](https://jestjs.io/) with `jsdom` and `TZ=UTC` (configured in `jest.config.js`), and are in `tests/unit/`. Keep parsing and scheduling logic decoupled from Obsidian APIs so it can be unit tested directly. Jest enforces global coverage thresholds of `92%` statements and `88%` branches on tested `src/` modules.

### End-to-End Tests

Anything that needs a real Obsidian (rendered review UI, vault events, files written to disk) is covered by end-to-end tests, run with [WebdriverIO](https://webdriver.io) and [wdio-obsidian-service](https://github.com/jesse-r-s-hines/wdio-obsidian-service). They download and launch Obsidian, so they are slower than the unit tests and are not part of `pnpm test`.

- `pnpm test:e2e` builds the plugin and runs every spec, each on desktop and again in mobile emulation (`E2E_MOBILE=0` skips the mobile run). `E2E_SPEC=deck-sources` limits the run to the spec files whose path contains that text.
- `OBSIDIAN_VERSION=earliest pnpm test:e2e` runs against the `minAppVersion` in `manifest.json`. `latest` is the default and a version number works too.

Specs are in `tests/e2e/specs`, one file per feature area. Each spec runs against a fixture vault from `tests/e2e/vaults`. By default that is `vaults/study`, a small study vault with cards and notes in every scheduling state. Dates in it are written as `{{today-3}}` or `{{today+5}}` and filled in when the suite starts, so "overdue" and "due later" stay true on any day. What it should contain is listed in `tests/e2e/fixtures.ts`. A spec that needs a different vault says so in its first line, `// @e2e vault=empty`. A spec on `vaults/empty` writes the notes it needs with `writeNote`, so its counts do not depend on the study vault. Each spec file starts Obsidian on a fresh copy of the vault. Parsing and scheduling logic stays in the Jest tests, and an e2e spec only checks that the result reaches the UI or the note. GitHub Actions runs the suite on every push to `main`, every Sunday, and before a release, and the `End-to-end tests` workflow can be started by hand.

#### Comparing a Branch with `main`

`pnpm e2e:compare` builds the plugin from the merge base with `origin/main` (`--base <ref>` picks another ref) and from your working tree, then runs the specs against both builds. It writes `build/e2e-compare/report/index.html`, which lists only the captures that changed, with the state differences and before, after, and pixel-diff screenshots. It takes a couple of minutes and is useful for UI changes. Captures are the `capture("name", { selector, state })` calls in the specs, and they do nothing unless `E2E_CAPTURE_DIR` is set. Specs and the vault come from your branch for both builds, so a spec that fails on the base only means that capture shows as new.

---

## Documentation

The documentation is written in Markdown under `docs/` and built with [ProperDocs](https://properdocs.org/) and [MkDocs Material](https://squidfunk.github.io/mkdocs-material/getting-started/). Documentation is maintained in English only so it stays accurate and easy to keep in sync with the codebase.

Changes to `docs/` or `properdocs.yml` are checked with `properdocs build --strict` on pull requests and deployed automatically to [https://stephenmwangi.com/obsidian-spaced-repetition/](https://stephenmwangi.com/obsidian-spaced-repetition/) when merged into `main`.

### Viewing Docs Locally

Initial setup:

1. Create a virtual environment: `python3 -m venv .venv`
2. Activate it: `source .venv/bin/activate` (or `.venv\Scripts\activate` on Windows)
3. Install dependencies: `pip install -r requirements.txt`

Preview and validate:

1. Activate the virtual environment.
2. Run `properdocs serve` and open [http://127.0.0.1:8000/obsidian-spaced-repetition/](http://127.0.0.1:8000/obsidian-spaced-repetition/).
3. Run `properdocs build --strict` before opening a PR to catch broken links or anchors. Set `NO_MKDOCS_2_WARNING=1` to hide the MkDocs 2.0 notice from `mkdocs-material`.

### Regenerating Documentation Screenshots

Screenshots in `docs/assets/desktop/` and `docs/assets/mobile/` are generated automatically in both light and dark Obsidian themes using the E2E harness:

```bash
pnpm docs:screenshots
```

The capture specs are in `tests/e2e/screenshots/` and run against `tests/e2e/vaults/study` so dates and card states stay deterministic.

---

## Maintenance

### Tips for Maintainers

- **Update docs before minor and major releases:** keep the documentation site and `README.md` aligned with shipped behavior before tagging a release.
- **Triage issues and keep the roadmap current:** use labels and the [roadmap](https://github.com/users/st3v3nmw/projects/6) so contributors and users can see what is planned next.

### Releasing a New Version

Replace `1.16.0` with the version you are releasing:

1. Create a release branch: `git switch -c release-v1.16.0`
2. Bump the version in `manifest.json` and `package.json` following [Semantic Versioning](https://semver.org/spec/v2.0.0.html). If the release requires a newer Obsidian API, update `minAppVersion` in `manifest.json` and add the entry to `versions.json`.
3. Run `pnpm changelog` to update `docs/changelog.md`.
4. Commit and push the branch, then open and merge the PR into `main`:

```bash
git add .
git commit -m "chore: release 1.16.0"
git push --set-upstream origin release-v1.16.0
```

5. Switch back to `main` and pull: `git switch main && git pull`
6. Tag and push the release:

```bash
git tag -a 1.16.0 -m "1.16.0"
git push --tags
```

The [release workflow](https://github.com/st3v3nmw/obsidian-spaced-repetition/blob/main/.github/workflows/release.yml) runs type-checking, build, and tests, then publishes the GitHub release artifacts.

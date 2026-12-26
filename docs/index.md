# Obsidian Spaced Repetition

<img class="off-glb" src="https://img.shields.io/github/downloads/st3v3nmw/obsidian-spaced-repetition/total" alt="Total downloads" /> <img class="off-glb" src="https://img.shields.io/github/downloads/st3v3nmw/obsidian-spaced-repetition/latest/total?style=flat-square" alt="Latest release downloads" /> <img class="off-glb" src="https://img.shields.io/github/manifest-json/v/st3v3nmw/obsidian-spaced-repetition?style=flat-square" alt="Plugin version" />

Fight the forgetting curve by reviewing flashcards and whole notes directly inside Obsidian.

Flashcards are written directly in your Markdown notes. The plugin supports question and answer cards, multiple choice cards, cloze deletions (including inside LaTeX math), and both the SM-2-OSR and FSRS scheduling algorithms. Whole-note review uses SM-2-OSR and links in your vault to schedule notes for ongoing study or incremental writing.

<div class="grid" markdown>

!!! tip "Getting Started"

    - Follow the 5-minute [Quickstart](quickstart.md)
    - See [Installation](index.md#installation) below
    - Read [Spaced Repetition Guides](resources.md) for study tips

!!! tip "Core Features"

    - [Flashcards](flashcards/flashcards-overview.md) and [Reviewing & Cramming](flashcards/reviewing.md)
    - [Reviewing Notes](notes.md)
    - [Repetition Algorithms](algorithms.md) and [Data Storage](data-storage.md)
    - [Settings](user-options.md) and [Commands & Shortcuts](plugin-commands.md)

!!! tip "Help & Support"

    - Ask questions or share feedback in [GitHub Discussions](https://github.com/st3v3nmw/obsidian-spaced-repetition/discussions/)
    - Report bugs or request features in [GitHub Issues](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/)

!!! tip "Contributing"

    - The plugin interface has been translated into Arabic, Chinese (Simplified and Traditional), Czech, Dutch, French, German, Hebrew, Italian, Japanese, Korean, Polish, Portuguese (Brazil), Russian, Spanish, Turkish, and Ukrainian by the Obsidian community. See the [translation guide](contributing.md#translating) to add or improve a translation.
    - Developers can contribute features and fixes using the [code contribution guide](contributing.md#code).

</div>

---

## Interface Overview

![Obsidian Spaced Repetition interface overview](assets/desktop/workspace-overview-light.png#only-light)
![Obsidian Spaced Repetition interface overview](assets/desktop/workspace-overview-dark.png#only-dark)

- **Left ribbon:** open the [Notes Review Queue](notes.md#note-review-queue) or click the **Review flashcards** icon to pick a [deck](flashcards/reviewing.md#deck-selection) and start [reviewing](flashcards/reviewing.md#reviewing).
- **Note editor:** tag a note (such as `#flashcards/geography/africa`) to assign its flashcards to a [deck](flashcards/decks.md#using-obsidian-tags), write cards like [single-line questions](flashcards/q-and-a-cards.md#single-line-basic) separated by `::`, and store scheduling info in [HTML comments](data-storage.md#individual-markdown-files) (or hidden metadata callouts).
- **Right sidebar:** browse due and upcoming notes in the [Notes Review Queue](notes.md#note-review-queue).
- **Status bar (bottom right):** view separate due-card and due-note counters. Each counter hides automatically when its count reaches zero, and you can toggle each item in **Settings > User Interface > Status Bar**.
- **Command Palette:** run any [plugin command](plugin-commands.md) from Obsidian's Command Palette.

---

## Installation

### From Obsidian Community Plugins

1. Open **Settings > Community plugins** in Obsidian.
2. Select **Browse** and search for `Spaced Repetition`.
3. Select **Install**, then **Enable**.

### Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub release](https://github.com/st3v3nmw/obsidian-spaced-repetition/releases).
2. Create a folder named `obsidian-spaced-repetition` inside `<your-vault>/.obsidian/plugins/`.
3. Copy the three files into that folder.
4. Reload Obsidian and enable **Spaced Repetition** under **Settings > Community plugins**.

---

## Support

<a href='https://ko-fi.com/M4M44DEN6' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://cdn.ko-fi.com/cdn/kofi3.png?v=2' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

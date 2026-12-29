# Obsidian Spaced Repetition Plugin

![SR Banner](./docs/assets/sr-banner.jpg)

<img src="https://img.shields.io/github/downloads/st3v3nmw/obsidian-spaced-repetition/total" alt="Total downloads" /> <img src="https://img.shields.io/github/downloads/st3v3nmw/obsidian-spaced-repetition/latest/total" alt="Latest release downloads" /> <img src="https://img.shields.io/github/manifest-json/v/st3v3nmw/obsidian-spaced-repetition" alt="Plugin version" /> <img alt="Codecov" src="https://img.shields.io/codecov/c/gh/st3v3nmw/obsidian-spaced-repetition" />

Fight the forgetting curve by reviewing flashcards (with SM-2-OSR or FSRS) and whole notes (with SM-2-OSR) directly in Obsidian.

- Read the full [documentation](https://stephenmwangi.com/obsidian-spaced-repetition/) or the [5-minute quickstart](https://stephenmwangi.com/obsidian-spaced-repetition/quickstart/).
- Report bugs or request features in [GitHub Issues](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/).
- Ask questions or share feedback in [GitHub Discussions](https://github.com/st3v3nmw/obsidian-spaced-repetition/discussions/).
- The plugin interface has been translated into _Arabic, Chinese (Simplified and Traditional), Czech, Dutch, French, German, Hebrew, Italian, Japanese, Korean, Polish, Portuguese (Brazil), Russian, Spanish, Turkish, and Ukrainian_ by the Obsidian community 😄. See the [translation guide](https://stephenmwangi.com/obsidian-spaced-repetition/contributing/#translating) to help translate.

## Features

### Flashcards

- [Question & Answer cards](https://stephenmwangi.com/obsidian-spaced-repetition/flashcards/q-and-a-cards/): single-line (`::`), single-line bidirectional (`:::`), multi-line (`?`), multi-line bidirectional (`??`), and interactive multiple-choice checklists.
- [Cloze cards](https://stephenmwangi.com/obsidian-spaced-repetition/flashcards/cloze-cards/): `==highlights==` (with optional sequence numbers, hints, and overlapping), optional `**bold**`, `{{curly brackets}}`, custom patterns, cloze input fields, and `\cloze` inside LaTeX math.
- [Decks & filtering](https://stephenmwangi.com/obsidian-spaced-repetition/flashcards/decks/): organize decks with nested tags (body or frontmatter) or vault folders, plus ignore tags and glob-based ignore folders.
- [Reviewing & cramming](https://stephenmwangi.com/obsidian-spaced-repetition/flashcards/reviewing/): modal or tab view, customizable hotkeys, card context breadcrumbs, inline editing, suspending cards, and cram mode.
- [Algorithms & storage](https://stephenmwangi.com/obsidian-spaced-repetition/algorithms/): SM-2-OSR or FSRS scheduling, optional metadata callouts (`> [!sr|card-metadata]`), and [periodic review reminders](https://stephenmwangi.com/obsidian-spaced-repetition/reminders/).

### Whole Notes

- [Reviewing notes](https://stephenmwangi.com/obsidian-spaced-repetition/notes/): tag notes with `#review`, browse due and upcoming notes in the sidebar queue with color-coded indicators, and schedule reviews with PageRank ordering and link-weighted ease.

### Statistics

- [Statistics](https://stephenmwangi.com/obsidian-spaced-repetition/statistics/): forecast, intervals, eases, card types, period filters, and a searchable Notes ease table.

## Quick Usage

### Creating Flashcards

1. Add `#flashcards` (or a nested tag like `#flashcards/science/physics`) to a note or its YAML frontmatter.
2. Write cards using any supported format:
    - Single-line basic: `What is the capital of Kenya?::Nairobi`
    - Single-line bidirectional: `Bonjour:::Hello`
    - Multi-line basic (`?` on its own line) or bidirectional (`??` on its own line)
    - Cloze deletion: `The first female prime minister of Australia was ==Julia Gillard==.`
3. Click the **Review flashcards** ribbon icon or run `Spaced Repetition: Review flashcards from all notes` (or `Select a deck to cram`).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/desktop/deck-list-dark.png">
  <img alt="Deck view" src="./docs/assets/desktop/deck-list-light.png">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/desktop/flashcard-qa-dark.png">
  <img alt="Card view" src="./docs/assets/desktop/flashcard-qa-light.png">
</picture>

### Reviewing Whole Notes

1. Tag a note with `#review`.
2. Open the sidebar queue with `Spaced Repetition: Open Notes Review Queue in sidebar` (or click a note directly).
3. Rate the note from the `⋮` menu next to the note, Obsidian's file menu, or the `Spaced Repetition: Review note as Easy / Good / Hard` commands.

## Privacy

The plugin makes no network requests. Your notes and review data stay in your vault. Links to the documentation open in your browser only when you click them.

## Links & Resources

- [Documentation](https://stephenmwangi.com/obsidian-spaced-repetition/)
- [Roadmap](https://github.com/users/st3v3nmw/projects/6)
- [Dev News](https://github.com/st3v3nmw/obsidian-spaced-repetition/discussions/categories/development-news)
- [Issues](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/)
- [Discussions](https://github.com/st3v3nmw/obsidian-spaced-repetition/discussions/)
- [Contributing](./CONTRIBUTING.md) and [Code of Conduct](./CODE_OF_CONDUCT.md)

## Support Development

<table>
    <thead>
        <tr>
            <th>Stephen Mwangi (Owner)</th>
            <th>Kyle Klus (Maintainer)</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td align="center">
                <a href="https://ko-fi.com/M4M44DEN6" target="_blank" style="text-decoration: none;">
                    <img height="30" style="border:0px;height:30px;" src="https://cdn.ko-fi.com/cdn/kofi3.png?v=2" border="0" alt="Buy Me a Coffee at ko-fi.com" />
                </a>
            </td>
            <td align="center">
                <a href="https://github.com/KyleKlus" style="text-decoration: none;">
                    <img src="https://img.shields.io/badge/Kyle%20Klus-darkgreen?style=flat&logo=github&label=Github&link=https%3A%2F%2Fgithub.com%2FKyleKlus" alt="GitHub" />
                </a>
            </td>
        </tr>
    </tbody>
</table>

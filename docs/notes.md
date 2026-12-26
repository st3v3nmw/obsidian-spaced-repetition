# Reviewing Notes

In addition to flashcards, you can schedule entire Markdown notes for spaced repetition. This works well for concept notes, reading notes, or an incremental writing inbox. For tips on structuring notes for review, see [Spaced Repetition Guides](resources.md#notes).

---

## Getting Started

Add `#review` anywhere in a note (or `review` in its YAML frontmatter `tags` list). The note appears under **New** in the **Notes Review Queue** sidebar.

You can customize the review tag or add multiple review tags under [Settings > Notes > Tags & Folders](user-options.md#note-settings) (for example, `#review #reading #inbox`). Nested tags like `#review/books` also create separate review decks in the queue.

To exclude specific notes or folders from note review, configure **Tags to ignore** and **Folders to ignore** (which supports folder paths and glob patterns such as `**/*.excalidraw.md`) on the **Notes** settings page. These filters are independent from your flashcard ignore settings.

---

## Notes Review Queue { #note-review-queue }

![Notes Review Queue sidebar](assets/desktop/note-review-queue-light.png#only-light){ width="300" }
![Notes Review Queue sidebar](assets/desktop/note-review-queue-dark.png#only-dark){ width="300" }

The Notes Review Queue groups tagged notes under each review deck into **New**, overdue dates, **Today**, and upcoming dates (up to **Maximum number of days to display on note review panel**, which defaults to `365`). You can customize how dates are formatted using Moment.js tokens in **Date format for note review queue** (default `MMM DD YYYY`).

### Note Schedule Indicators

Each note in the queue has a colored bar along its left edge:

- **Blue:** new, not reviewed yet
- **Green:** due today
- **Red:** overdue

Collapsed date folders show a colored dot on the right reflecting the most urgent note inside (overdue beats due today, and due today beats new). Notes scheduled for a future day have no bar, and folders with nothing new or due have no dot.

To change these colors, override `--sr-color-blue`, `--sr-color-green`, and `--sr-color-red` in an Obsidian [CSS snippet](https://help.obsidian.md/snippets).

### Opening the Queue

By default, the Notes Review Queue opens in the right sidebar on startup (controlled by **Enable note review pane on startup** in **Settings > Notes**). You can also open it at any time from the left ribbon or by running `Spaced Repetition: Open Notes Review Queue in sidebar`.

---

## Reviewing a Note

To open a note for review, use any of these methods:

- Single-click a note title in the **Notes Review Queue**.
- Click the `<N> note(s) due` counter in Obsidian's status bar at the bottom right.
- Run the command `Spaced Repetition: Review a note` from the Command Palette.

If you have more than one note review deck, clicking the status bar or running `Review a note` asks which deck to open from.

After reading or working on the note, rate it as **Easy**, **Good**, or **Hard** depending on how well you know the material:

- Click the `⋮` button next to the note in the **Notes Review Queue**.
- Open Obsidian's file menu (**More options**) on the active note and choose `Review: Easy`, `Review: Good`, or `Review: Hard` (toggleable under **Settings > User Interface > Integration into Obsidian**).
- Run `Spaced Repetition: Review note as Easy`, `Review note as Good`, or `Spaced Repetition: Review note as Hard` from the Command Palette. You can bind custom hotkeys to these three commands in Obsidian's **Settings > Hotkeys**.

![Note rating menu](assets/desktop/note-review-menu-light.png#only-light){ width="220" }
![Note rating menu](assets/desktop/note-review-menu-dark.png#only-dark){ width="220" }

After you rate the note, the plugin writes its schedule to the note's YAML frontmatter:

```yaml
---
sr-due: 2026-04-15
sr-interval: 4
sr-ease: 270
---
```

Turn on **Open next note automatically after a review** under **Settings > Notes** to advance straight to the next due note in the same deck after rating.

---

## How Notes Are Ordered and Scheduled

Whole-note review always uses the [SM-2-OSR](algorithms.md#sm-2-osr) algorithm, even if you use FSRS for flashcards.

- **Review order:** due notes are always prioritized before new notes. By default, notes are ordered by importance using PageRank across the links in your vault (earliest due date first for scheduled notes, then PageRank). Turn on **Open a random note for review** in **Settings > Notes** to pick randomly instead.
- **Initial ease:** when a note is reviewed for the first time, its starting ease blends your **Base ease**, the ease of linked notes (weighted by **Maximum link contribution**), and the average ease of any scheduled flashcards inside the note.
- **Burying flashcards on note review:** if **Bury sibling cards until the next day** is enabled in **Settings > Flashcards**, reviewing a whole note also buries the flashcards inside that note until the next day.

---

## Status Bar Counter

Obsidian's status bar shows `<N> note(s) due` for notes due today or overdue. The counter hides automatically when no notes are due, and can be toggled under **Settings > User Interface > Status Bar**. Clicking it opens the next note to review.

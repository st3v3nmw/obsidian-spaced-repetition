# Data Storage

All scheduling data is stored locally inside your Obsidian vault, right alongside your notes and flashcards.

---

## Scheduling Information

### Individual Markdown Files

#### Flashcard Scheduling Comments

When you review a flashcard, the plugin adds an HTML comment next to the card so it stays invisible in Reading view.

Under **SM-2-OSR**, each card entry stores `due date`, `interval (days)`, and `ease`:

```markdown
What is the capital of Kenya?::Nairobi
<!--SR:!2026-04-15,51,230-->
```

Under **FSRS**, each card entry starts with `fsrs` and stores `due timestamp`, `interval (days)`, `stability`, `difficulty`, `state`, `repetitions`, `lapses`, `learning steps`, and `last review`:

```markdown
What is the capital of Kenya?::Nairobi
<!--SR:!fsrs,2026-04-15T09:00:00.000Z,12,28.4,5.1,2,3,0,0,2026-04-03T09:00:00.000Z-->
```

Cards scheduled with [FSRS-7](algorithms.md#fsrs-versions) start with `fsrs7` and store the fast stability after the stability:

```markdown
What is the capital of Kenya?::Nairobi
<!--SR:!fsrs7,2026-04-15T09:14:24.000Z,10.07143659,5.69148946,32.23815599,3.49771674,2,2,0,0,2026-04-05T07:31:31.879Z-->
```

When a single flashcard block generates multiple cards (such as a bidirectional card or multi-deletion cloze), each card gets its own `!` entry in order inside the same comment:

```markdown
Bonjour:::Hello
<!--SR:!2026-04-15,4,270!2000-01-01,1,250-->
```

Unreviewed sibling cards use `2000-01-01` as a placeholder until reviewed. SM-2 and FSRS entries can also sit in the same comment while transitioning between algorithms. Suspended cards append `,suspended` to their entry (`<!--SR:!2026-04-15,51,230,suspended-->`).

When the [usage history](statistics.md#usage-history) is on, each card also gets a permanent id the first time it is shown in a session (`<!--SR:!2026-04-15,51,230,id=k2n8x0c4qz7m-->`). A card that was never reviewed gets an entry with the placeholder date and its id. Keep the id when you edit a card. When copying a card, remove the id from the copy to keep the original card’s history. If the plugin finds duplicate ids during a vault scan, the first card in file path and note order keeps the id. Other copies receive new ids when shown. Events already recorded under a shared id stay together.

By default, comments go on the line below the card. Turn on **Save scheduling comment on the same line as the flashcard's last line?** under **Settings > Data** to place comments inline (applies to all card types except cards ending in a fenced code block, and keeps Markdown lists intact).

#### Metadata Callouts

If you want scheduling comments hidden in Live Preview as well as Reading view, turn on **Use callouts for scheduling comments** under **Settings > Data**. New comments are wrapped inside a metadata callout styled to stay hidden in the editor:

```markdown
What is the capital of Kenya?::Nairobi
> [!sr|card-metadata]
> <!--SR:!2026-04-15,51,230-->
```

To convert existing comments across your vault, click **Migrate** next to **Migrate scheduling comments to sr metadata callout** under **Settings > Data**.

!!! warning "Back up before migrating"

    Migration modifies every note containing scheduled flashcards. Back up your vault first in case you want to revert.

#### Note Frontmatter

Scheduling information for whole-note review is stored in YAML frontmatter at the top of the note:

```yaml
---
sr-due: 2026-04-15
sr-interval: 4
sr-ease: 270
---
```

Per-note text direction (`direction: rtl` or `direction: ltr`) is also read from YAML frontmatter.

### Single Scheduling File

Storing all scheduling data in a single external file outside your notes is not yet implemented. Track progress in [issue #162](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/162).

---

## Plugin Data (`data.json`)

Plugin settings and buried-sibling tracking are stored in `.obsidian/plugins/obsidian-spaced-repetition/data.json`:

- **Settings:** all options configured in the plugin's settings pages.
- **Card postponement list (`buryDate` and `buryList`):** when **Bury sibling cards until the next day** is enabled, the plugin stores compact numeric hashes of cards reviewed today so their siblings stay buried until the next day without copying card text.

---

## Deleting Scheduling Data and Resetting Settings

Under **Settings > Data**, you can delete scheduling data across your vault in three scopes:

- **Delete Scheduling Data:** removes scheduling data from all notes and flashcards.
- **Delete Scheduling Data in Notes:** removes `sr-*` frontmatter fields from all notes.
- **Delete Scheduling Data in Cards:** removes `<!--SR:...-->` comments (and metadata callouts) from all flashcards.

Turn on **Delete tags when deleting scheduling data** before running a deletion if you also want the plugin to remove its configured flashcard or review tags. Only the plugin's own configured tags are removed, leaving your other tags intact.

To delete scheduling data from a single note only, enable **Enable file menu delete button** under **Settings > User Interface > Integration into Obsidian**, then use the options in that note's file menu.

!!! warning "Scheduling data deletion cannot be undone"

    Back up your vault before running bulk deletion actions under **Settings > Data**.

To restore all plugin options to defaults without touching scheduling data in your notes, click **Reset settings** at the bottom of **Settings > Data**.

---

## Network Access

Your notes, flashcards, and scheduling data stay on your device and are never sent anywhere. The plugin makes no network requests of its own.

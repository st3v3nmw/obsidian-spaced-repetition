# Flashcards Overview

Flashcards are written in standard Obsidian Markdown notes. You do not need a separate database or special file format.

To include a note's flashcards in review sessions, assign them to a [deck](decks.md) using tags (such as `#flashcards`) or folder-based decks. A note does not need a whole-note `#review` tag to contain flashcards.

---

## Flashcard Types

Two types of flashcards are supported:

<div class="grid" markdown>

!!! note "Question & Answer"

    [Question & Answer](q-and-a-cards.md) cards split a prompt and an answer with a separator (`::`, `:::`, `?`, or `??`). Multi-line cards also support interactive multiple choice checklists.

    <hr class="thin">
    ![Question and answer flashcard example](../assets/desktop/flashcard-qa-light.png#only-light)
    ![Question and answer flashcard example](../assets/desktop/flashcard-qa-dark.png#only-dark)

!!! note "Cloze"

    [Cloze](cloze-cards.md) cards hide one or more parts of a sentence or formula on the front and reveal them on the back. Each hidden part is a **cloze deletion**. Math formulas use the `\cloze` macro.

    <hr class="thin">
    ![Cloze flashcard example](../assets/desktop/flashcard-cloze-light.png#only-light)
    ![Cloze flashcard example](../assets/desktop/flashcard-cloze-dark.png#only-dark)

</div>

For guidelines on writing and structuring flashcards, see [Spaced Repetition Guides](../resources.md#flashcards).

---

## Flashcards, Cards, and Siblings

One flashcard in a note can generate a single card or multiple related cards.

| Flashcard Type | Cards Generated |
| --- | --- |
| [Single-line Basic](q-and-a-cards.md#single-line-basic) | 1 card (front and back) |
| [Single-line Bidirectional](q-and-a-cards.md#single-line-bidirectional) | 2 cards (each side tested as front and back) |
| [Multi-line Basic](q-and-a-cards.md#multi-line-basic) | 1 card (front and back) |
| [Multi-line Bidirectional](q-and-a-cards.md#multi-line-bidirectional) | 2 cards (each side tested as front and back) |
| [Multiple Choice](q-and-a-cards.md#multiple-choice-questions) | 1 card with clickable checklist options |
| [Cloze](cloze-cards.md) | 1 or more cards, based on the cloze deletions and sequence numbers |

### Sibling Cards

When one flashcard block generates multiple cards (for example, a bidirectional card or a multi-deletion cloze card), those cards are **sibling cards**.

If you turn on **Bury sibling cards until the next day** in [Settings > Flashcards > Tags & Folders](../user-options.md#tags-folders), reviewing a card hides its remaining sibling cards until the next day. Reviewing a whole note (through [Notes review](../notes.md)) also buries all flashcards in that note until the next day.

---

## Formatting Inside Cards

Flashcards use Obsidian's Markdown renderer, so lists, tables, callouts, images, embeds, LaTeX math, and internal links all work inside prompts and answers.

By default, a blank line ends a multi-line or cloze card, except inside a fenced code block (` ``` ` or `~~~`). To include blank lines elsewhere in a card, see [Cards with Blank Lines](cards-with-blank-lines.md).

---

## Right-to-Left (RTL) Support

The plugin supports RTL languages such as Arabic, Hebrew, and Persian (Farsi) in two ways:

- **Vault-wide:** enable **Editor > Right-to-left (RTL)** in Obsidian's settings.
- **Per note:** add a `direction` property to the note's YAML frontmatter (matching the convention used by the `RTL Support` plugin):

```yaml
---
direction: rtl
---
```

Use `direction: ltr` to force left-to-right rendering on a specific note. Mixing LTR and RTL directions across different cards inside the same note is not currently supported.

---

## Card Maintenance

### Editing Cards

You can edit card text directly in your note or click the **Edit** button during a review session. See [Editing Cards](reviewing.md#editing-cards) for details.

### Deleting Cards

- **Delete a card in your note:** delete both the card text and its `<!--SR:...-->` scheduling comment (or metadata callout).
- **Delete from the review UI:** turn on **Show Delete button** in **Settings > User Interface > Integration into Obsidian** to add a **Delete Card** action to the card `⋮` menu.
- **Keep the text, remove only scheduling data:** use the file menu delete options (enabled via **Enable file menu delete button** in **Settings > User Interface**) or bulk deletion in **Settings > Data**.

### Pausing or Ignoring Cards

- **Pause a single card:** [suspend the card](reviewing.md#suspending-cards) during review (`@` or the toolbar button). This hides the card from both review and cram sessions while keeping its schedule.
- **Ignore an entire note or folder:** add a tag to **Tags to ignore** or a path/glob pattern to **Folders to ignore** under **Settings > Flashcards > Tags & Folders**. See [Excluding Notes and Folders](decks.md#excluding-notes-and-folders).
- **Comment out an unscheduled card:** wrap the card in an HTML comment:

```markdown
<!--
Draft question::Draft answer
-->
```

!!! warning "Do not wrap already-scheduled cards in HTML comments"

    HTML comments cannot be nested. If a card already has a `<!--SR:...-->` scheduling comment, wrapping it in another `<!-- ... -->` comment stops at the inner `-->` and breaks parsing. Suspend the card instead, or remove its `<!--SR:...-->` comment before commenting it out.

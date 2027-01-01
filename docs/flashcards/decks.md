# Decks & Filtering

Flashcards are grouped into decks and nested subdecks so you can study one topic at a time or review everything together.

![Deck list example](../assets/desktop/deck-list-light.png#only-light)
![Deck list example](../assets/desktop/deck-list-dark.png#only-dark)

You can organize decks in one of two ways: **Obsidian tags** (the default) or **vault folders**.

---

## Using Obsidian Tags

By default, the plugin looks for notes containing `#flashcards` (or any nested subtag such as `#flashcards/science/physics`).

You can configure one or more root tags under **Settings > Flashcards > Tags & Folders > Flashcard tags**, separated by spaces or newlines:

```text
#flashcards #anki #vocab
```

### Nested Subdecks

Slashes in tags create nested subdecks. For example, `#flashcards/science/physics` places cards in `flashcards > science > physics`.

### Frontmatter Tags

You can declare flashcard tags in a note's YAML frontmatter `tags` property instead of the note body. Omit the leading `#` (or wrap the tag in quotes) as required by YAML:

```yaml
---
tags:
  - flashcards/history
  - flashcards/exam-prep
---
```

All flashcard tags in frontmatter are grouped together and act as the default deck (or decks) for cards in that note.

### Multiple Decks in a Single File

A body tag applies to all flashcards that follow it until the next body tag:

```markdown
#flashcards/deckA
Question 1 (in deckA)::Answer 1
Question 2 (in deckA)::Answer 2

#flashcards/deckB
Question 3 (in deckB)::Answer 3

#flashcards/deckC
Question 4 (in deckC)::Answer 4
```

If a note has flashcards written *before* the first body tag, those cards fall back to the note's frontmatter flashcard tags (or to the first body flashcard tag in the note if frontmatter has none).

### Putting One Card in Multiple Decks

Place multiple tags on the same line, separated by spaces, to assign the following cards to all listed decks at once:

```markdown
#flashcards/language/words #flashcards/trivia #flashcards/tv
A group of cats is called a::clowder
```

### Question-Specific Tags

Put one or more flashcard tags at the very start of a card's first line to assign **only that card** to different decks. The tags are stripped from the card front during review:

```markdown
#flashcards/deckA
Question 1 (in deckA)::Answer 1

#flashcards/deckB Question 2 (in deckB only)::Answer 2

Question 3 (back in deckA)::Answer 3
```

Here, `Question 2` belongs only to `deckB`, while `Question 3` stays in `deckA`.

---

## Using Folder Structure

Turn on **Convert folders to decks and subdecks** in [Settings > Flashcards > Tags & Folders](../user-options.md#tags-folders) to derive deck names from your vault's folder hierarchy instead of tags:

`Folder/sub-folder/sub-sub-folder` becomes `Folder > sub-folder > sub-sub-folder`.

Folder mode replaces tag-based decks completely rather than combining with them:

- **Flashcard tags are ignored for deck assignment:** a card inside `Biology/` tagged `#flashcards/Other` still goes into the `Biology` deck. Question-specific tags at the start of a card are still stripped from display, but do not change the deck.
- **Every note in a folder is scanned:** any note inside a folder contributes all of its flashcards, whether or not it has a flashcard tag.
- **Vault root notes are skipped:** notes at the root of your vault produce no flashcards in folder mode, even if they contain `#flashcards`. Place flashcard notes inside at least one folder.
- **Ignore rules still apply:** `Tags to ignore` and `Folders to ignore` still exclude notes as usual.
- **Note review is unaffected:** whole-note review still uses its own `#review` tags.

---

## Excluding Notes and Folders

Two filters under **Settings > Flashcards > Tags & Folders** let you exclude notes from flashcard scanning (in both tag mode and folder mode):

- **Tags to ignore:** enter tags separated by spaces or newlines (for example, `#draft #archive`). Any note containing a matching tag (or subtag) is excluded from flashcard review.
- **Folders to ignore:** enter folder paths or glob patterns, one per line. By default, `**/*.excalidraw.md` is ignored so Excalidraw files are not parsed as flashcards.

Example **Folders to ignore** entries:

```text
Templates/Scripts
Archive
**/*.excalidraw.md
```

Flashcards and whole-note review each have their own **Tags to ignore** and **Folders to ignore** settings (on the **Flashcards** and **Notes** settings pages respectively).

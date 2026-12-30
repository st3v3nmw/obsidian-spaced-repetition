# Quickstart

Create and review your first flashcards and your first review note in about five minutes.

---

## 1. Install and enable the plugin

Install **Spaced Repetition** from **Settings > Community plugins > Browse** in Obsidian, then turn it on. See [Installation](index.md#installation) for manual install steps.

---

## 2. Create your first flashcards

Create a new note in your vault and paste the following Markdown:

```markdown
#flashcards/quickstart

What is the capital of Kenya?::Nairobi

What are the three primary colors of light?
?
Red, green, and blue.

The first female prime minister of Australia was ==Julia Gillard==.
```

In this note:

- `#flashcards/quickstart` tells the plugin to scan this note for flashcards and place them in the `quickstart` subdeck under `flashcards`.
- `::` creates a [single-line Q&A card](flashcards/q-and-a-cards.md#single-line-basic).
- `?` on its own line creates a [multi-line Q&A card](flashcards/q-and-a-cards.md#multi-line-basic).
- `==...==` creates a [cloze deletion card](flashcards/cloze-cards.md).

You can also put `#flashcards` (or `#flashcards/quickstart`) in your note's YAML frontmatter `tags` property instead of the note body. See [Decks & Filtering](flashcards/decks.md) for folder-based decks and ignore rules.

---

## 3. Review your flashcards

1. Click the **Review flashcards** icon (stacked cards) on the left ribbon, or open the Command Palette and run `Spaced Repetition: Review flashcards from all notes`.
2. In the deck list, select **quickstart** (or **All Decks**).
3. Read the front of the card, then press `Space` or `Enter` (or click **Show Answer**) to reveal the back.
4. Rate how well you recalled the answer using **Again**, **Hard**, **Good**, or **Easy** (or press `1` for Again, `2` for Hard, `3` for Good, `4` for Easy, or `Space`/`Enter` for Good).

After you review a card, the plugin writes a hidden scheduling comment right below it in your note:

```markdown
What is the capital of Kenya?::Nairobi
<!--SR:!2026-04-15,4,270-->
```

Because it is an HTML comment, it stays invisible in Reading view. You can also switch to hidden callouts or save the comment on the same line in **Settings > Data**.

---

## 4. Review a whole note

Whole-note review schedules entire notes for periodic revisiting instead of individual flashcards.

1. Add the `#review` tag anywhere in a note (or `review` in its YAML frontmatter `tags` list).
2. Click the **Open Notes Review Queue in sidebar** icon on the left ribbon, or run `Spaced Repetition: Open Notes Review Queue in sidebar`.
3. Click the note in the sidebar to open it.
4. Click the `⋮` button next to the note in the sidebar (or open the file menu, or run `Spaced Repetition: Review note as Good`) and choose **Hard**, **Good**, or **Easy**.

The plugin records the note's next review date in its YAML frontmatter (`sr-due`, `sr-interval`, `sr-ease`).

---

## Next steps

- Learn all card formats in [Question & Answer Cards](flashcards/q-and-a-cards.md) and [Cloze Cards](flashcards/cloze-cards.md).
- Organize larger vaults with [Decks & Filtering](flashcards/decks.md).
- See keyboard shortcuts, cram mode, editing, and suspending in [Reviewing & Cramming](flashcards/reviewing.md).
- Compare SM-2-OSR and FSRS in [Repetition Algorithms](algorithms.md).
- See all options in [Settings](user-options.md) and [Commands & Shortcuts](plugin-commands.md).

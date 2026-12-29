# Cards with Blank Lines

By default, [Multi-line Basic](q-and-a-cards.md#multi-line-basic), [Multi-line Bidirectional](q-and-a-cards.md#multi-line-bidirectional), and [Cloze](cloze-cards.md) flashcards end at the first blank line.

There is one built-in exception: **fenced code blocks** (` ``` ` or `~~~`) can contain blank lines without changing any settings. The parser reads everything until the matching closing fence.

If you need blank lines outside a fenced code block (for example, before a Markdown table or between paragraphs), set an explicit end marker under **Settings > Flashcards > Flashcard Separators**.

---

## Setting a Custom End Marker

1. Open **Settings > Flashcards > Flashcard Separators**.
2. Find **Characters denoting the end of clozes and multiline flashcards** and click **Unlock Setting**.
3. Read and confirm the warning modal.
4. Enter the marker you want to use on its own line at the end of every multi-line and cloze card (for example, `+++`).

!!! warning "Update existing cards before changing this setting"

    Changing this setting applies to your entire vault. Every existing multi-line and cloze card must end with your chosen marker, or the plugin will not split cards where you expect and could lose scheduling data. Add the marker to existing cards (and back up your vault) before enabling it.

---

## Including a Table in a Multi-line Answer

Obsidian requires a blank line before a Markdown table for the table to render instead of displaying as plain text. With `+++` set as your end marker, put a blank line after `?` and close the card with `+++`:

```markdown
#flashcards

List the first two elements of the periodic table.
?

| Atomic Number | Element | Symbol |
| --- | --- | --- |
| 1 | Hydrogen | H |
| 2 | Helium | He |
+++
```

---

## Including Blank Lines in a Cloze Card

With **Convert `==highlights==` to clozes** enabled and **Characters denoting the end of clozes and multiline flashcards** set to `+++`, a cloze card can span multiple paragraphs:

```markdown
#flashcards

The ==mitochondrion== generates most of the cell's supply of ==ATP==.

It is commonly called the ==powerhouse== of the cell.
+++
```

This generates three sibling cards, one per cloze deletion.

---

## Limitations

Blank lines are only allowed **after** the parser knows what kind of card it is reading:

- **Multi-line Q&A cards:** blank lines work only on the **answer** side (after `?` or `??`), not on the question side.
- **Cloze cards:** blank lines work only **after the first line that contains a cloze deletion**. Any blank line before the first cloze starts a new block.

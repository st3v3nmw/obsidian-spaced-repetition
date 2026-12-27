# Question & Answer Cards

Question & Answer (Q&A) cards pair a prompt on the front with an answer on the back. Cards must belong to a deck before they appear in reviews, either through a tag such as `#flashcards` or through folder-based decks. See [Decks & Filtering](decks.md) for setup details.

---

## Single-line Basic

Separate the prompt and answer with `::` (configurable under [Settings > Flashcards > Flashcard Separators](../user-options.md#flashcard-separators)):

```markdown
What is the capital of Kenya?::Nairobi
```

| Card Front | Card Back |
| --- | --- |
| What is the capital of Kenya? | Nairobi |

---

## Single-line Bidirectional

Separate two sides with `:::` to generate two sibling cards, one in each direction (configurable under [Settings > Flashcards > Flashcard Separators](../user-options.md#flashcard-separators)):

```markdown
Bonjour:::Hello
```

| Card | Front | Back |
| --- | --- | --- |
| Card 1 | Bonjour | Hello |
| Card 2 | Hello | Bonjour |

Both cards are [sibling cards](flashcards-overview.md#sibling-cards). Turn on [Bury sibling cards until the next day](../user-options.md#tags-folders) if you only want to review one direction per day.

---

## Multi-line Basic

Put `?` on its own line between the front and back (configurable under [Settings > Flashcards > Flashcard Separators](../user-options.md#flashcard-separators)):

```markdown
What are the three primary
colors of light?
?
Red, green, and blue.
```

| Card Front | Card Back |
| --- | --- |
| What are the three primary<br>colors of light? | Red, green, and blue. |

By default, a blank line ends the card. Both sides must touch the `?` line unless you configure an end marker or use a fenced code block. See [Cards with Blank Lines](cards-with-blank-lines.md).

---

## Multi-line Bidirectional

Put `??` on its own line between the two sides to generate two sibling cards (configurable under [Settings > Flashcards > Flashcard Separators](../user-options.md#flashcard-separators)):

```markdown
Front line 1
Front line 2
??
Back line 1
Back line 2
```

| Card | Front | Back |
| --- | --- | --- |
| Card 1 | Front line 1<br>Front line 2 | Back line 1<br>Back line 2 |
| Card 2 | Back line 1<br>Back line 2 | Front line 1<br>Front line 2 |

To include blank lines inside a multi-line card, see [Cards with Blank Lines](cards-with-blank-lines.md). Both cards are [sibling cards](flashcards-overview.md#sibling-cards), controlled by [Bury sibling cards until the next day](../user-options.md#tags-folders).

---

## Multiple Choice Questions

Combine a multi-line card (`?`) with a Markdown task list on the front side to create an interactive multiple-choice card. Mark the correct option (or options) with `[x]` and incorrect options with `[ ]`:

```markdown
What is the capital of France?
- [ ] London
- [x] Paris
- [ ] Berlin
?
Paris is the capital of France.
```

During review, the checkboxes are hidden and each item renders as a clickable option button. For a single correct option (`[x]`), clicking any option (or pressing `1`–`9` on desktop) selects it and immediately flips the card to the back, highlighting the correct option in green and an incorrect choice in red, with the answer text shown below a divider. When a card has multiple `[x]` options, clicking or pressing `1`–`9` toggles your selections, and clicking **Show Answer** (or pressing `Ctrl/Cmd+Enter` while focused on an option, or `Enter`/`Space` outside an option) reveals the answer with missed correct options outlined in dashed green. You can also move between options with `Tab` and select with `Enter` or `Space`.

![Multiple-choice card after selecting an answer](../assets/desktop/flashcard-multiple-choice-light.png#only-light)
![Multiple-choice card after selecting an answer](../assets/desktop/flashcard-multiple-choice-dark.png#only-dark)

Any Markdown checklist (`- [ ]` or `- [x]`) on the front of a multi-line card is treated as multiple-choice options. The explanation below `?` is optional for multiple-choice cards with at least two options and one `[x]`. To randomize option order each time a card is reviewed, turn on **Shuffle multiple-choice options** under **Settings > Spaced Repetition > User Interface**.

If you want to avoid creating real tasks in plugins like Obsidian Tasks or Dataview, you can use parentheses instead of square brackets:

```markdown
What is the capital of France?
- ( ) London
- (x) Paris
- ( ) Berlin
?
```

Task-free options are converted to interactive choices only when reviewed, so your notes stay free of task entries.

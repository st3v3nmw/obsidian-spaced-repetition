# Cloze Cards

With [Question & Answer cards](q-and-a-cards.md), you write the front and back separately. With **cloze cards**, you write one block of text and mark the words or phrases to hide during review. Each hidden part is a **cloze deletion**.

---

## Default Syntax

By default, the plugin uses the highlight cloze pattern `==[123;;]answer[;;hint]==`. These forms work without changing any settings:

| Form | Meaning |
| --- | --- |
| `==answer==` | Basic cloze deletion (shows `[...]` on the front) |
| `==answer;;hint==` | Cloze deletion with a hint (shows `[hint]` on the front) |
| `==1;;answer==` | Numbered cloze deletion (group deletions with the same number on one card) |
| `==1;;answer;;hint==` | Numbered cloze deletion with a hint |
| `==ashh;;answer==` | Overlapping cloze deletion (`a` ask, `h` hide, `s` show per card) |

### Built-in Cloze Toggles

In **Settings > Flashcards > Flashcard Separators**, three toggles add or remove standard patterns in **Cloze Patterns**:

- **Convert `==highlights==` to clozes** (`==[123;;]answer[;;hint]==`, enabled by default)
- **Convert `**bolded text**` to clozes** (`**[123;;]answer[;;hint]**`, off by default)
- **Convert `{{curly brackets}}` to clozes** (`{{[123;;]answer[;;hint]}}`, off by default)

You can enable more than one toggle at once, or add your own syntax under [Custom Cloze Patterns](#custom-cloze-patterns).

---

## Cloze Deletions

### Single Cloze Deletion

```markdown
The first female prime minister of Australia was ==Julia Gillard==.
```

| Card Front | Card Back |
| --- | --- |
| The first female prime minister of Australia was [...]. | The first female prime minister of Australia was Julia Gillard. |

### Multiple Cloze Deletions

When one block has multiple cloze deletions, the plugin generates one sibling card per deletion. Each card hides its target deletion and leaves the others visible:

```markdown
The first female ==prime minister== of Australia was ==Julia Gillard==.
```

| Card | Front | Back |
| --- | --- | --- |
| Card 1 | The first female [...] of Australia was Julia Gillard. | The first female prime minister of Australia was Julia Gillard. |
| Card 2 | The first female prime minister of Australia was [...]. | The first female prime minister of Australia was Julia Gillard. |

These cards are [sibling cards](flashcards-overview.md#sibling-cards). Turn on [Bury sibling cards until the next day](../user-options.md#tags-folders) to review at most one sibling card per day.

Text cloze deletions must stay on a single line. To include blank lines inside a cloze card, see [Cards with Blank Lines](cards-with-blank-lines.md).

---

## Cloze Types

All examples below use the default `==[123;;]answer[;;hint]==` pattern. If you prefer footnote syntax such as `==answer==^[hint][^1]`, see [Custom Cloze Patterns](#custom-cloze-patterns) first.

### Simplified Clozes

Simplified clozes hide one deletion per card and leave the others visible. Add an optional hint after the answer, separated by `;;`:

```markdown
This ==note== does not need a ==number;;hint== on clozes.
```

This generates two cards:

1. Front: `This [...] does not need a number on clozes.`
2. Front: `This note does not need a [hint] on clozes.`

Both cards share the same back: `This note does not need a number on clozes.`

### Classic Clozes

Classic clozes add a sequence number before `;;` to order cards and group multiple deletions onto the same card:

```markdown
This is a ==1;;cloze;;a hint==. This is ==2;;too, but without hint==. And this one is asked ==1;;together with the first cloze==.
```

This generates two cards:

1. Front: `This is a [a hint]. This is too, but without hint. And this one is asked [...].`
2. Front: `This is a cloze. This is [...]. And this one is asked together with the first cloze.`

Both cards share the same back: `This is a cloze. This is too, but without hint. And this one is asked together with the first cloze.`

A number before `;;` is always read as a card number, so it cannot also be the answer. To hide a small number and give it a hint, write the card number yourself: `==1;;5;;kg==` hides `5` with the hint `kg`, while `==5;;kg==` is card 5 with the answer `kg`. A number above 50 is the exception. A block that would need more than 50 cards is read again with the numbers as part of the answers, so `==2024;;year==` hides `2024` with the hint `year`.

### Generalized Cloze Overlapping

Generalized Cloze Overlapping lets you control how each deletion appears on every card in a list or sequence. Write one letter per card before `;;`:

- `a` (ask): hide on the front, reveal on the back.
- `h` (hide): hide on both the front and the back.
- `s` (show): show on both the front and the back.

```markdown
==hshs;;Some context for items 2 and 4 that would spoil items 1 and 3.==
- ==ashh;;Item 1==
- ==hash;;Item 2==
- ==hhas;;Item 3==
- ==hhha;;Item 4==
```

This generates 4 cards, asking items 1 through 4 in order:

- Card 1 asks Item 1 while hiding the context and items 2 to 4.
- Card 2 asks Item 2 while showing the context and Item 1, and hiding items 3 and 4.
- Card 3 asks Item 3 while showing Item 2 and hiding the context and items 1 and 4.
- Card 4 asks Item 4 while showing the context and Item 3, and hiding items 1 and 2.

---

## Custom Cloze Patterns

In **Settings > Flashcards > Flashcard Separators > Cloze Patterns**, you can define your own cloze syntax. Put one pattern per line.

Inside a pattern:

- `answer` marks where the hidden text goes.
- Square brackets `[...]` mark optional parts for sequence numbers (`123`) and hints (`hint`), along with any delimiter characters you choose.

| Style | Pattern in Settings | Simplified | Numbered (Classic) | Overlapping |
| --- | --- | --- | --- | --- |
| Default highlight | `==[123;;]answer[;;hint]==` | `==Portuguese==` or `==Portuguese;;language==` | `==1;;Portuguese==` or `==1;;Portuguese;;language==` | `==a;;Portuguese==` or `==a;;Portuguese;;language==` |
| Anki-like | `{{[123::]answer[::hint]}}` | `{{Portuguese}}` or `{{Portuguese::language}}` | `{{1::Portuguese}}` or `{{1::Portuguese::language}}` | `{{a::Portuguese}}` or `{{a::Portuguese::language}}` |
| Footnote style | `==answer==[^\[hint\]][\[^123\]]` | `==Portuguese==` or `==Portuguese==^[language]` | `==Portuguese==[^1]` or `==Portuguese==^[language][^1]` | `==Portuguese==[^a]` or `==Portuguese==^[language][^a]` |

Two things to watch for when writing custom patterns:

- **Avoid conflicts with Q&A separators.** For example, the Anki-like pattern `{{[123::]answer[::hint]}}` uses `::`, which conflicts with the default single-line Q&A separator `::`. Change the single-line separator if you use `::` inside cloze patterns.
- **Escape literal square brackets with a single backslash.** Settings are read verbatim, so write `\[` and `\]` (not double backslashes), as in `==answer==[^\[hint\]][\[^123\]]`.

You can combine multiple patterns by placing each one on its own line in **Cloze Patterns**:

```text
{{[123;;]answer[;;hint]}}
==answer==[^\[hint\]][\[^123\]]
```

Then use them in the same note:

```markdown
This card mixes ==highlighted clozes==[^1] and {{2;;curly clozes}}.
```

All deletions within the same flashcard block must use the same Cloze Type (all Simplified, all Classic, or all Overlapping). Separate flashcard blocks in the same note can use different Cloze Types.

---

## Cloze Input Fields

Turn on **Convert cloze patterns to input fields** in **Settings > User Interface > Flashcards** to type your answer directly on the card front. Each text cloze becomes a text box with the first box focused automatically, and pressing `Enter` reveals the back. On the back, your typed answer is compared against the expected answer (case-sensitive): exact matches appear in green, while mismatches show your input in red with strikethrough followed by the correct answer in green.

Cloze input fields apply to text clozes only. Math clozes written with `\cloze` stay rendered as MathJax formulas.

![Cloze card with an input field](../assets/desktop/flashcard-cloze-input-light.png#only-light)
![Cloze card with an input field](../assets/desktop/flashcard-cloze-input-dark.png#only-dark)

---

## Clozes in Math (LaTeX)

Inside inline math (`$...$`) or block math (`$$...$$`), mark a cloze deletion with the `\cloze{answer}{hint}` macro.

Standard cloze delimiters do not work inside math because `==` and `**` alter LaTeX output and `{{...}}` collides with LaTeX braces. Inside `$...$` and `$$...$$`, your text cloze patterns are ignored so ordinary formulas such as `\frac{{a}}{b}` or `{{n} \choose {k}}` stay untouched, and `\cloze` is the only way to create a deletion.

The second argument (`hint`) is optional, so `\cloze{answer}` works on its own. Because TeX reads an immediately following brace group as the second argument (skipping spaces in between), pass an empty hint when a formula continues with a brace group, such as `\cloze{f}{}{(x)}`.

When you read a note, `\cloze{answer}{hint}` renders as just `answer`, so the formula looks normal. When you review, the answer is hidden on the front (shown as `[hint]`, or `[…]` without a hint) and revealed on the back.

```markdown
$$
\cloze{c^2}{} = \cloze{a^2 + b^2}{Pythagoras}
$$
```

This generates two sibling cards:

| Card | Front | Back |
| --- | --- | --- |
| Card 1 | […] = *a*<sup>2</sup> + *b*<sup>2</sup> | *c*<sup>2</sup> = *a*<sup>2</sup> + *b*<sup>2</sup> |
| Card 2 | *c*<sup>2</sup> = [Pythagoras] | *c*<sup>2</sup> = *a*<sup>2</sup> + *b*<sup>2</sup> |

![Math cloze card in review](../assets/desktop/flashcard-cloze-math-light.png#only-light)
![Math cloze card in review](../assets/desktop/flashcard-cloze-math-dark.png#only-dark)

Answers can contain braces, fractions, roots, and nested LaTeX, such as `\cloze{\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}}{}`.

### Sequence Numbers and Overlapping in Math

`\cloze` supports [Classic Clozes](#classic-clozes) and [Generalized Cloze Overlapping](#generalized-cloze-overlapping) through an optional first argument in square brackets:

- `\cloze[1]{answer}{hint}`: a sequence number. Deletions with the same number are asked on the same card, in numerical order.
- `\cloze[ash]{answer}{hint}`: an overlapping string. The *i*-th letter sets what the deletion does on card *i* (`a` ask, `h` hide, `s` show).

```markdown
$$
\cloze[1]{(a+b)^2}{} = \cloze[2]{a^2 + 2ab + b^2}{} \quad \text{and} \quad \cloze[1]{(a-b)^2}{} = a^2 - 2ab + b^2
$$
```

This asks both squares on card 1 and the expansion on card 2. Without square brackets, `\cloze{answer}{hint}` creates one card per deletion.

`\cloze` works inside math regardless of your configured text cloze patterns, so you do not need to add it to [Custom Cloze Patterns](#custom-cloze-patterns).

A single card can also mix `\cloze` with text cloze patterns. Without sequence numbers, each deletion becomes its own card (`\cloze` cards first):

```markdown
$E = \cloze{mc^2}{}$ was published in ==1905==
```

This produces two cards: one hiding `mc^2` and one hiding `1905`. Sequence numbers are shared across syntaxes, so `\cloze[1]{mc^2}{}` and `==1;;1905==` are asked on the same card.

If a note is already open when the plugin loads, `\cloze` may appear unrendered until its view refreshes. Switch to another note and back, or reopen the note. Notes opened afterward render right away.

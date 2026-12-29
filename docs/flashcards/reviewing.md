# Reviewing & Cramming

You can study flashcards in two modes:

- **[Review Mode](#reviewing):** shows only new cards (never reviewed) and due cards (ready according to your [algorithm](../algorithms.md)). Each rating updates the card's schedule.
- **[Cram Mode](#cramming):** shows every non-suspended card in the chosen deck or note, even cards not yet due, without modifying their scheduling data.

---

## Deck Selection

Click the **Review flashcards** icon on the left ribbon, or run `Spaced Repetition: Review flashcards from all notes`, to open the deck list.

![Deck list view](../assets/desktop/deck-list-light.png#only-light)
![Deck list view](../assets/desktop/deck-list-dark.png#only-dark)

In the deck list:

- **Mode switcher:** use the dropdown in the top right to switch between **Review Mode** and **Cram Mode**.
- **All Decks:** click **All Decks** at the top to study across every deck in one session.
- **Deck tree:** decks and subdecks are listed alphabetically. Clicking a parent deck includes all of its subdecks. Toggle **Deck trees should be initially displayed as expanded** in **Settings > User Interface > Flashcards** to start collapsed instead.
- **Count badges:** each row shows four color-coded counts: **Due** (green), **New** (blue), **Seen** (yellow), and **Total** (red).

When a card belongs to multiple decks, it is shown only once per session.

---

## Modal View vs. Tab View

By default, flashcard sessions open in a modal window over your workspace (`60%` width and height on desktop, `100%` on mobile). Resizing the modal on desktop saves the new size automatically.

To review inside a regular Obsidian tab instead, enable **Open in new tab** under **Settings > User Interface > Integration into Obsidian**. Desktop and mobile each have their own toggle and modal size settings.

![Mobile flashcard review view](../assets/mobile/flashcard-qa-light.png#only-light){ width="300" }
![Mobile flashcard review view](../assets/mobile/flashcard-qa-dark.png#only-dark){ width="300" }

---

## Card Toolbar and Menu

While viewing a card, the toolbar across the top provides quick actions:

| Control | Action |
| --- | --- |
| **Back** | Return to the deck list. |
| **Deck progress** | Shows the current deck name and remaining card counts. |
| **Edit** | Open the [Edit Card](#editing-cards) modal to change the card's text. |
| **Reset** | Reset the card's scheduling data (disabled until the answer is shown, asks for confirmation). |
| **Skip** | Skip this card (and its siblings) for the rest of the current session without changing its schedule. |
| **Suspend** | [Suspend](#suspending-cards) the current card so it stops appearing in reviews and cram sessions. |
| **Undo** | [Undo](#undo-redo) your last action. |
| **`⋮` menu** | Opens additional card actions (see below). |

Inside the **`⋮` menu**:

- **In modal view:** `Open card in background` (opens the source note behind the modal), `Close and jump to card` (closes the modal and jumps to the card's line), and `View Card Info` (shows current ease, interval, and source file).
- **In tab view:** `Jump to card` and `View Card Info`.
- **Optional Delete Card:** if you enable **Show Delete button** under **Settings > User Interface > Integration into Obsidian**, `Delete Card` also appears in `⋮` (with a confirmation prompt).
- **Narrow and mobile screens:** `Edit Card`, `Reset card's progress`, `Skip`, `Suspend card`, and `Undo` collapse into the `⋮` menu automatically to save space.

---

## Editing Cards

Click **Edit** in the toolbar to modify a card without leaving your session. Q&A cards open with separate **Front** and **Back** fields, while cloze cards open in a single text box. Press `Ctrl+Enter` (Windows/Linux) or `Cmd+Enter` (macOS) to save your changes.

![Edit Card modal](../assets/desktop/flashcard-edit-modal-light.png#only-light)
![Edit Card modal](../assets/desktop/flashcard-edit-modal-dark.png#only-dark)

---

## Card Context

When **Show context in cards** is enabled under [Settings > User Interface > Flashcards](../user-options.md#ui-preferences), the card displays its note title and heading trail above the prompt (for example, `Trivia > Capitals > Africa`):

```markdown
#flashcards

# Trivia

## Capitals

### Africa

Kenya::Nairobi
```

![Card context displayed above a flashcard](../assets/desktop/flashcard-context-light.png#only-light)
![Card context displayed above a flashcard](../assets/desktop/flashcard-context-dark.png#only-dark)

---

## Keyboard Shortcuts

Default keyboard shortcuts work on **desktop** (ignored while typing inside a text input or textarea, and disabled on mobile):

| Key | Card Front | Card Back |
| --- | --- | --- |
| `Space` or `Enter` | Show Answer | Rate **Good** |
| `1` (or Numpad `1`) | | Rate **Hard** |
| `2` (or Numpad `2`) | | Rate **Good** |
| `3` (or Numpad `3`) | | Rate **Easy** |
| `0` (or Numpad `0`) | | Reset card's progress (immediate) |
| `S` | Skip card | Skip card |
| `J` | Jump to card / open in background | Jump to card / open in background |
| `@` | Suspend card | Suspend card |
| `Ctrl+Z` (`Cmd+Z` on macOS) | Undo last action | Undo last action |
| `Ctrl+Shift+Z` or `Ctrl+Y` (`Cmd+Shift+Z` on macOS) | Redo last undone action | Redo last undone action |

**Again** has no built-in shortcut key by default. Click the **Again** button, or enable custom hotkeys below to assign a key to `Spaced Repetition: Review card as Again`.

### Custom Hotkeys

To rebind card review shortcuts (including **Again**):

1. Enable **Open in new tab** under **Settings > User Interface > Integration into Obsidian**.
2. Enable **Use custom hotkeys** right below it (desktop only, requires **Open in new tab**).
3. Open Obsidian's **Settings > Hotkeys**, search for `Spaced Repetition`, and assign hotkeys to the card review commands (such as `Review card as Again`, `Review card as Good`, `Show Answer`, `Skip`, and `Suspend card`).

When **Use custom hotkeys** is on, the default keys above are turned off so they do not conflict with your custom bindings.

---

## Suspending Cards

Suspending a card hides it from both review and cram sessions until you unsuspend it. Use it for cards you want to keep in your notes without studying them right now.

- Press `@` or click **Suspend** in the toolbar to suspend the current card.
- Only that specific card is suspended. Other sibling cards from the same cloze or bidirectional flashcard continue to appear.
- The card keeps its schedule with `,suspended` appended to its scheduling entry:

```markdown
<!--SR:!2026-04-15,13,290,suspended-->
```

To unsuspend cards:

- Open the note and run `Spaced Repetition: Unsuspend flashcards in this note` to unsuspend every suspended card in that note.
- Or remove `,suspended` manually from the card's scheduling comment.

Suspended cards are excluded from deck counts, review sessions, cram sessions, and statistics.

---

## Undo & Redo { #undo-redo }

Press `Ctrl+Z` (`Cmd+Z` on macOS) or click **Undo** in the toolbar to undo your last action in the review session. You can undo a review, a reset, a skip, and a suspension, up to the last 100 actions.

- **Undo** restores the card's schedule and shows the card again. The cards after it keep their order, even if you answer differently this time. If the review [buried the sibling cards](../user-options.md#flashcard-review), they are unburied.
- **Redo** (`Ctrl+Shift+Z` or `Ctrl+Y`, `Cmd+Shift+Z` on macOS, or **Redo** in the `⋮` menu) restores the exact schedule of the undone review and continues with the same next card as before.

After the last card of a deck, you can also undo from the deck list. Redo is available until you answer, skip, or suspend a card, or return to the deck list. Both end when you close the review.

Deleting and editing a card can't be undone this way. If you changed a card's text in the note after the action, undo shows an error and changes nothing.

---

## Reviewing

During a normal review session, reveal the answer and rate your recall with **Again**, **Hard**, **Good**, or **Easy**. By default, each button previews the next review interval (toggleable in **Settings > User Interface > Flashcards**). You can also customize the button labels and set a **Button Press Delay (ms)** to prevent accidental double-presses.

To start over on a card, click **Reset** in the toolbar (or press `0` on the card back). Under SM-2-OSR, resetting sets the interval to 1 day and default ease. Under FSRS, resetting returns the card to a new state. In both cases, the card is requeued in the current session.

### How Reviews Are Saved

After you rate a card, the plugin saves its scheduling data in an HTML comment right below the card:

```markdown
<!--SR:!2026-04-15,13,290-->
```

HTML comments stay hidden in Reading view. Under **Settings > Data**, you can also:

- Enable **Save scheduling comment on the same line as the flashcard's last line?** to keep comments inline. This applies to **all card types** except cards ending in a fenced code block, and prevents comments from breaking Markdown lists.
- Enable **Use callouts for scheduling comments** to store schedules inside collapsible `> [!sr|card-metadata]` callouts that stay hidden in Live Preview as well.

See [Data Storage](../data-storage.md) for the exact SM-2, FSRS, and callout formats.

---

## Cramming

Cram Mode shows every non-suspended card in the chosen deck or note without changing its scheduling data. On the back of each card, Cram Mode shows two buttons:

- **Again:** keeps the card in the queue so you see it again later in the same cram session.
- **Easy:** marks the card done for this cram session.

![Cram Mode card back](../assets/desktop/flashcard-cram-light.png#only-light)
![Cram Mode card back](../assets/desktop/flashcard-cram-dark.png#only-dark)

You can start cramming from the deck list or inside a single note:

| Scope | How to Start |
| --- | --- |
| Any deck (including subdecks) | Run `Spaced Repetition: Select a deck to cram`, or open the deck list and switch the top-right dropdown to **Cram Mode**. |
| Active note only | Run `Spaced Repetition: Cram flashcards in this note`. |

# Commands & Shortcuts

All plugin commands are available in Obsidian's Command Palette (`Ctrl+P` on Windows/Linux, `Cmd+P` on macOS) under the `Spaced Repetition:` prefix, and can be assigned custom hotkeys in Obsidian's **Settings > Hotkeys**.

---

## General Commands

These 10 commands are always registered. Commands that act on a single note only appear when a Markdown note is active.

| Command | Scope | What It Does |
| --- | --- | --- |
| `Spaced Repetition: Review flashcards from all notes` | Vault | Opens the flashcard deck list in Review Mode. |
| `Spaced Repetition: Select a deck to cram` | Vault | Opens the flashcard deck list in Cram Mode. |
| `Spaced Repetition: Review flashcards in this note` | Active note | Starts a Review Mode session for flashcards in the open note. |
| `Spaced Repetition: Cram flashcards in this note` | Active note | Starts a Cram Mode session for flashcards in the open note. |
| `Spaced Repetition: Unsuspend flashcards in this note` | Active note | Unsuspends every suspended flashcard in the open note. |
| `Spaced Repetition: Open Notes Review Queue in sidebar` | Vault | Opens or focuses the Notes Review Queue sidebar pane. |
| `Spaced Repetition: Review a note` | Vault | Opens the next due note for review (prompts for a deck if you have multiple note review decks). |
| `Spaced Repetition: Review note as Easy` | Active note | Rates the open note as Easy (uses your custom Easy label if renamed). |
| `Spaced Repetition: Review note as Good` | Active note | Rates the open note as Good (uses your custom Good label if renamed). |
| `Spaced Repetition: Review note as Hard` | Active note | Rates the open note as Hard (uses your custom Hard label if renamed). |

---

## Default Flashcard Shortcuts (Desktop)

When reviewing flashcards on desktop with **Use custom hotkeys** turned off (the default), these keyboard shortcuts work directly inside the review modal or tab:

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

[Undo](flashcards/reviewing.md#undo-redo) also works in the deck list, for example after the last card of a deck.

Shortcuts are ignored while typing inside an input box (such as cloze input fields or the Edit Card modal) and do not run on mobile. **Again** has no built-in default shortcut. To bind a key to **Again** or customize any card shortcut, enable custom hotkeys below.

---

## Custom Hotkey Commands (Desktop, Tab View Only)

To bind your own keys for card review actions:

1. Open **Settings > Spaced Repetition > User Interface > Integration into Obsidian**.
2. Turn on **Open in new tab**, then turn on **Use custom hotkeys**.
3. Open Obsidian's **Settings > Hotkeys** and assign keys to the 11 commands below.

Turning on **Use custom hotkeys** disables the default card shortcuts above so they do not conflict with your custom bindings.

| Command | Active When | What It Does |
| --- | --- | --- |
| `Spaced Repetition: Show Answer` | Card Front | Reveals the back of the card. |
| `Spaced Repetition: Review card as Again` | Card Back | Rates the card as Again. |
| `Spaced Repetition: Review card as Hard` | Card Back | Rates the card as Hard. |
| `Spaced Repetition: Review card as Good` | Card Back | Rates the card as Good. |
| `Spaced Repetition: Review card as Easy` | Card Back | Rates the card as Easy. |
| `Spaced Repetition: Skip` | Card Front or Back | Skips the current card (and its siblings) for this session. |
| `Spaced Repetition: Suspend card` | Card Front or Back | Suspends the current card. |
| `Spaced Repetition: Undo last action` | Card Front or Back, deck list | Undoes the last review, reset, skip, or suspension. |
| `Spaced Repetition: Redo last undone action` | Card Front or Back | Redoes the last undone action. |
| `Spaced Repetition: Reset card's progress` | Card Back | Resets the card's schedule and requeues it. |
| `Spaced Repetition: Open card in background` | Card Back | Opens the source note at the card's line. |

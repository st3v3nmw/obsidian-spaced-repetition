# Settings

Open **Settings > Spaced Repetition** in Obsidian to configure the plugin. Settings are organized across seven pages: **Main**, **Flashcards**, **Notes**, **Scheduling**, **User Interface**, **Data**, and **AI & TTS**.

---

## Main

The landing page links to each settings subpage, [Statistics](statistics.md), documentation, and community links, plus language and logging controls.

### Language & Logging

| Setting | Default | Description |
| --- | --- | --- |
| **Language Settings** | `- Obsidian's Default -` | Override the plugin interface language independently of Obsidian's language. Restart Obsidian for changes to take full effect. |
| **Show the scheduler's debugging information on the developer console** | Off | Logs scheduling calculations to Obsidian's developer console. |
| **Show the parser's debugging information on the developer console** | Off | Logs flashcard parsing details to Obsidian's developer console. |
| **Debug Log** | Read-only | Displays recent log output with a **Copy** button for bug reports. |

---

## Flashcards

### Tags & Folders

| Setting | Default | Description |
| --- | --- | --- |
| **Flashcard tags** | `#flashcards` | Space- or newline-separated root tags used to find flashcard notes and build tag-based decks (for example, `#flashcards #anki`). |
| **Convert folders to decks and subdecks** | Off | Uses your vault's folder hierarchy for decks instead of tags. Replaces tag-based decks completely and skips notes at the vault root. See [Using Folder Structure](flashcards/decks.md#using-folder-structure). |
| **Bury sibling cards until the next day** | Off | Hides remaining sibling cards from the same flashcard block until the next day after you review one, and buries all flashcards in a note when you review that whole note. |
| **Tags to ignore** | Empty | Space- or newline-separated tags. Notes containing any matching tag (or subtag) are excluded from flashcard review. |
| **Folders to ignore** | `**/*.excalidraw.md` | Folder paths or glob patterns (one per line) excluded from flashcard scanning (for example, `Templates/Scripts` or `**/*.excalidraw.md`). |

### Flashcard Review

| Setting | Default | Description |
| --- | --- | --- |
| **Order cards in a deck are displayed during review** | `Randomly within a deck (All due cards first)` | Controls card order during a review session. Options: sequential (new first or due first), random within a deck (new first or due first), random card from random deck, or random card from random deck (all due cards first). |
| **Order decks are displayed during review** | `Sequentially (once all cards in previous deck reviewed)` | Controls the order decks are reviewed when studying a parent deck or **All Decks** (sequentially or randomly). Disabled when card order is set to a random-deck-and-card mode. |

### Flashcard Separators

| Setting | Default | Description |
| --- | --- | --- |
| **Convert `==highlights==` to clozes** | On | Adds or removes `==[123;;]answer[;;hint]==` in **Cloze Patterns**. |
| **Convert `**bolded text**` to clozes** | Off | Adds or removes `**[123;;]answer[;;hint]**` in **Cloze Patterns**. |
| **Convert `{{curly brackets}}` to clozes** | Off | Adds or removes `{{[123;;]answer[;;hint]}}` in **Cloze Patterns**. |
| **Cloze Patterns** | `==[123;;]answer[;;hint]==` | Newline-separated patterns defining custom cloze syntax. See [Custom Cloze Patterns](flashcards/cloze-cards.md#custom-cloze-patterns). |
| **Separator for inline flashcards** | `::` | Separator for [Single-line Basic](flashcards/q-and-a-cards.md#single-line-basic) cards. Changing separators requires updating existing cards manually. |
| **Separator for inline reversed flashcards** | `:::` | Separator for [Single-line Bidirectional](flashcards/q-and-a-cards.md#single-line-bidirectional) cards. |
| **Separator for multiline flashcards** | `?` | Line separator for [Multi-line Basic](flashcards/q-and-a-cards.md#multi-line-basic) cards. |
| **Separator for multiline reversed flashcards** | `??` | Line separator for [Multi-line Bidirectional](flashcards/q-and-a-cards.md#multi-line-bidirectional) cards. |
| **Characters denoting the end of clozes and multiline flashcards** | Empty (blank line) | Custom line marker (such as `+++`) used to end multi-line and cloze cards so you can include blank lines inside cards. Protected behind an **Unlock Setting** button. See [Cards with Blank Lines](flashcards/cards-with-blank-lines.md). |

---

## Notes { #note-settings }

### Tags & Folders { #note-tags-folders }

| Setting | Default | Description |
| --- | --- | --- |
| **Tags to review** | `#review` | Space- or newline-separated tags that add notes to the [Notes Review Queue](notes.md). Nested tags create separate review decks. |
| **Tags to ignore** | Empty | Space- or newline-separated tags excluded from note review. |
| **Folders to ignore** | `**/*.excalidraw.md` | Folder paths or glob patterns (one per line) excluded from note review. |

### Notes Review Queue

| Setting | Default | Description |
| --- | --- | --- |
| **Date format for note review queue** | `MMM DD YYYY` | [Moment.js](https://momentjs.com/docs/#/displaying/format/) format for date headings in the Notes Review Queue. Reopen the queue view to see changes. |
| **Open next note automatically after a review** | Off | Opens the next due note in the same review deck right after you rate the current note. |
| **Open a random note for review** | Off | Picks a random note from the queue instead of ordering notes by importance (PageRank). |
| **Enable note review pane on startup** | On | Opens the Notes Review Queue sidebar automatically when Obsidian starts. |
| **Maximum number of days to display on note review panel** | `365` | Limits how many days into the future the queue displays (minimum `1`). |

---

## Scheduling

### Review Reminders

See [Review Reminders](reminders.md) for how reminders pause during active editing or open review sessions.

| Setting | Default | Description |
| --- | --- | --- |
| **Review reminders** | Off | Periodically checks for new or due flashcards and notifies you when cards are ready. |
| **Check immediately on startup** | Off | Runs one reminder check as soon as Obsidian finishes loading. |
| **Reminder interval (minutes)** | `5` | How often to check for ready flashcards (`1` to `1440` minutes). |
| **Reminder message** | Empty | Custom message shown in the reminder notice (defaults to the standard notice text when empty). |
| **Automatically open review** | On | Opens the flashcard review session directly when a reminder fires. |
| **Show notice when reminding** | On | Displays a temporary Obsidian notice when a reminder fires. |
| **Play sound when reminding** | On | Plays a short alert sound when a reminder fires (desktop only). |
| **Bounce dock icon when reminding** | On | Bounces Obsidian's dock icon when a reminder fires (desktop only). |

### Algorithm

See [Repetition Algorithms](algorithms.md) for formulas and switching details.

| Setting | Default | Description |
| --- | --- | --- |
| **Algorithm** | `OSR's variant of SM-2` | Choose between `SM-2-OSR` and `FSRS` for flashcards and clozes. Whole-note review always uses SM-2-OSR. |
| **FSRS desired retention** *(FSRS only)* | `0.9` | Target recall probability when a card comes due (must be greater than `0` and at most `1`). |
| **Base ease** *(SM-2-OSR only)* | `250` | Starting ease for new cards and notes (minimum `130`). |
| **Maximum link contribution** *(SM-2-OSR only)* | `100%` | Maximum weight (`0%` to `100%`) that linked notes' ease contributes to a new note's initial ease. |
| **Interval change when you review a flashcard/note as hard** *(SM-2-OSR only)* | `50%` | Multiplier (`1%` to `99%`) applied to the interval when rating **Hard**. |
| **Easy Bonus** *(SM-2-OSR only)* | `130%` | Extra interval multiplier (minimum `100%`) applied when rating **Easy**. |
| **Enable load balancer** *(SM-2-OSR only)* | On | Shifts intervals longer than 7 days to a nearby day with fewer scheduled reviews. |
| **Maximum interval in days** | `36525` | Upper cap on any scheduled interval (minimum `1` day, defaults to about 100 years). |
| **Start of day** | `00:00:00` | Time of day (`HH:MM:SS`) when a new review day begins (for example, `04:00:00` for late-night studying). |

---

## User Interface { #ui-preferences }

### Integration into Obsidian

| Setting | Default | Description |
| --- | --- | --- |
| **Open in new tab** | Off (desktop and mobile separately) | Opens flashcard review in a regular Obsidian tab instead of a modal window. |
| **Use custom hotkeys** | Off | Registers dedicated card review commands in Obsidian's **Settings > Hotkeys** and disables built-in card shortcuts. Desktop only, requires **Open in new tab** to be enabled. |
| **Enable the review options in the file menu** | On | Adds `Review: Easy`, `Review: Good`, and `Review: Hard` to Obsidian's file menu for notes. |
| **Enable file menu delete button** | Off | Adds scheduling-data deletion actions for the active note to Obsidian's file menu. |
| **Show Delete button** | Off | Adds a **Delete Card** action to the card `⋮` menu during review. |
| **Flashcard Height Percentage** | `60%` desktop / `100%` mobile | Height of the flashcard modal (`10%` to `100%`, stored per platform). Resizing the desktop modal updates this automatically. |
| **Flashcard Width Percentage** | `60%` desktop / `100%` mobile | Width of the flashcard modal (`10%` to `100%`, stored per platform). Resizing the desktop modal updates this automatically. |

### Status Bar

| Setting | Default | Description |
| --- | --- | --- |
| **Show status bar** | On | Master toggle for all plugin items in Obsidian's status bar. |
| **Show card status bar item** | On | Shows `<N> card(s) due` in the status bar (hidden automatically when `0`). |
| **Show note status bar item** | On | Shows `<N> note(s) due` in the status bar (hidden automatically when `0`). |

### Flashcards { #ui-flashcards }

| Setting | Default | Description |
| --- | --- | --- |
| **Deck trees should be initially displayed as expanded** | On | Controls whether nested subdecks start expanded or collapsed in the deck list. |
| **Show context in cards** | On | Displays the note title and heading path above each card during review. |
| **Convert cloze patterns to input fields** | Off | Replaces text cloze deletions with text input boxes on the card front. See [Cloze Input Fields](flashcards/cloze-cards.md#cloze-input-fields). |
| **Show next review time in the review buttons** | On | Displays each rating's predicted next interval on the review buttons. |

### Flashcards & Notes

| Setting | Default | Description |
| --- | --- | --- |
| **Easy Button Text** | `Easy` | Custom label for the Easy rating button and commands. |
| **Good Button Text** | `Good` | Custom label for the Good rating button and commands. |
| **Hard Button Text** | `Hard` | Custom label for the Hard rating button and commands. |
| **Again Button Text** | `Again` | Custom label for the Again rating button and commands. |
| **Button Press Delay (ms)** | `0` | Cooldown delay (`0` to `5000` ms, step `100`) before review buttons accept another press, helping prevent accidental double-taps. |

---

## Data

### Storage of Scheduling Data

| Setting / Action | Default | Description |
| --- | --- | --- |
| **Save scheduling comment on the same line as the flashcard's last line?** | Off | Places `<!--SR:...-->` inline at the end of a card instead of on the next line (applies to all card types except cards ending in a fenced code block). |
| **Use callouts for scheduling comments** | Off | Wraps new scheduling comments in `> [!sr|card-metadata]` callouts so they stay hidden in Live Preview. |
| **Migrate scheduling comments to sr metadata callout** | Action button | Converts existing scheduling comments across your vault into metadata callouts. Back up your vault first. |

### Delete Scheduling Data

| Setting / Action | Default | Description |
| --- | --- | --- |
| **Delete tags when deleting scheduling data** | Off | Also removes the plugin's configured flashcard or review tags when running a deletion action below. |
| **Delete Scheduling Data** | Action button | Deletes scheduling data from all notes and flashcards in the vault. |
| **Delete Scheduling Data in Notes** | Action button | Deletes `sr-*` frontmatter scheduling data from all notes. |
| **Delete Scheduling Data in Cards** | Action button | Deletes `<!--SR:...-->` scheduling comments and metadata callouts from all flashcards. |

### Reset Settings

| Action | Description |
| --- | --- |
| **Reset settings** | Restores all plugin settings to their default values without modifying scheduling data in your notes. |

---

## AI & TTS

Text-to-speech settings for audio review. Audio is read from the flashcard front only, and generated audio is cached locally to avoid repeated server calls.

### Cache

| Setting / Action | Default | Description |
| --- | --- | --- |
| **Audio Cache** | — | TTS audio files are cached locally in `.obsidian/plugins/obsidian-spaced-repetition/cache/`. The **Clear Cache** button deletes the cache. |

### Text-to-Speech

| Setting | Default | Description |
| --- | --- | --- |
| **Enable TTS** | Off | Enables text-to-speech for flashcards. |
| **TTS Provider** | `Browser Speech (Default)` | Choose between browser speech or an OpenAI-compatible TTS server (like Kokoro, oMLX, OpenAI). |
| **TTS Base URL** *(server only)* | `http://localhost:8880/v1` | Base URL for your TTS server (for example, `http://localhost:8880/v1` or `https://api.openai.com/v1`). |
| **TTS API Key** *(server only)* | Empty | API key if required by your TTS server. Stored as a secret; leave blank if not needed. |
| **TTS Model** *(server only)* | `kokoro` | Model name (for example, `kokoro` or `tts-1`). |
| **TTS Voice** *(server only)* | Empty | Voice used for server speech. Changing the voice automatically generates and caches new audio files. |
| **Test TTS Connection** *(server only)* | Action button | Plays a test speech snippet to verify the server connection. |
| **Browser TTS Voice Name** *(browser only)* | Empty | Optional specific voice name from your browser's speech synthesis list. |
| **Test Browser TTS** *(browser only)* | Action button | Plays a test snippet using browser speech synthesis. |

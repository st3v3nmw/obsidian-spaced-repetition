# Repetition Algorithms

A spaced repetition algorithm decides when a flashcard or note should next appear for review based on how easily you recalled it.

| Algorithm | Scope | Status |
| --- | --- | --- |
| [SM-2-OSR](#sm-2-osr) | Flashcards and notes | Implemented (default) |
| [FSRS](#fsrs) | Flashcards and clozes only | Implemented |
| [User-Specified Intervals](#user-specified-intervals) | Flashcards and notes | Planned |

---

## SM-2-OSR

SM-2-OSR is this plugin's variant of [Anki's algorithm](https://faqs.ankiweb.net/what-spaced-repetition-algorithm.html), based on [SM-2](https://www.supermemo.com/en/archives1990-2015/english/ol/sm2). It is the default algorithm for flashcards and is always used for whole-note reviews.

### Ratings and Interval Formula

Flashcards support four ratings (**Again**, **Hard**, **Good**, and **Easy**) plus **Reset**. Whole-note reviews support three ratings (**Hard**, **Good**, and **Easy**).

Starting from the item's current `interval` (minimum `1` day), current `ease` (minimum `130`), and any overdue delay (`delay` in whole days past the due date):

- **Easy:** increases `ease` by `20` and sets `interval = (interval + delay) * ease / 100 * easyBonus` (default `easyBonus` is `1.3`, or `130%`).
- **Good:** keeps `ease` unchanged and sets `interval = (interval + delay / 2) * ease / 100`.
- **Hard:** decreases `ease` by `20` (floor `130`) and sets `interval = max(1, (interval + delay / 4) * lapsesIntervalChange)` (default `0.5`, or `50%`).
- **Again** (flashcards only): decreases `ease` by `20` (floor `130`), sets `interval = 0`, and requeues the card.

All calculated intervals are capped at **Maximum interval in days** (default `36525`, about 100 years).

### Load Balancer

Instead of adding random fuzz to intervals, SM-2-OSR uses a deterministic load balancer when **Enable load balancer** is turned on (default on). For intervals longer than 7 days, the plugin checks nearby days and picks the day with the fewest reviews already scheduled:

- 8 to 21 days: searches `±1` day
- 22 to 180 days: searches up to `±3` days (`5%` of the interval)
- Over 180 days: searches up to `±7` days (`2.5%` of the interval)

### Note Importance and Initial Ease

For whole-note review, SM-2-OSR runs PageRank over the links between notes in your vault so more central notes are prioritized first.

When a note is reviewed for the first time, its initial ease blends your **Base ease** (default `250`), the weighted ease of linked notes (controlled by **Maximum link contribution**, default `100%`), and the average ease of any scheduled flashcards already in that note. New SM-2 flashcards inside a note inherit that note's ease.

---

## FSRS

FSRS (Free Spaced Repetition Scheduler) models your probability of recalling a card and schedules the next review for the point where that probability drops to your target retention. The algorithm is documented on the [fsrs4anki wiki](https://github.com/open-spaced-repetition/fsrs4anki/wiki), and this plugin uses the [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) library.

Select FSRS under **Settings > Scheduling > Algorithm**. It applies to flashcards and clozes only. Whole-note reviews continue to use SM-2-OSR.

### FSRS-6 and FSRS-7 { #fsrs-versions }

Two versions of FSRS are in use side by side. FSRS-6 uses its default parameters, FSRS-7 can be [fitted to your reviews](#fsrs7-fit):

| Card | FSRS version |
| --- | --- |
| New card | FSRS-7 |
| Card that you reset | FSRS-7 |
| SM-2-OSR card, when you review it the next time | FSRS-7 |
| Card that is already scheduled with FSRS-6 | FSRS-6 |

FSRS-7 keeps a second memory value per card (a fast memory trace next to the slow one), and its intervals are fractional days, so a card can become due at any time of the day. The second value can only be calculated from the complete review history of a card. That's why a card that is already on FSRS-6 stays there: moving it would replace its memory state by a guess. When you reset such a card, it starts over with FSRS-7.

### Fitting FSRS-7 to Your Reviews { #fsrs7-fit }

How fast you forget differs from the average that the default parameters of FSRS-7 (the 34 weights) are made for. With **Fit FSRS-7 to your reviews** (on by default), the plugin calculates your own weights from the [usage history](statistics.md#usage-history), with the official [FSRS optimizer](https://github.com/open-spaced-repetition/fsrs-rs). Everything is calculated on your device, and nothing is sent anywhere.

- **When:** as soon as the history has `1000` usable reviews, and again whenever there are 25% more. The plugin checks this when Obsidian starts and once a day when you review. With fewer reviews, the weights would mostly fit to chance and could be worse than the default.
- **Usable reviews:** a card's first review only starts its memory, so the repetitions after it count. All reviews of the card have to be in the history. Cards that you reviewed before the history began don't count until you reset them.
- **Test:** the weights are first fitted to the older 80% of the reviews, and have to predict the newest 20% better than the current weights do. Only then they are fitted to all reviews and used. Otherwise nothing changes.
- **Your cards:** due dates stay as they are. The next time you review a card, its memory state is recalculated from the history with the new weights, so its next interval already fits them. Cards without a complete history continue from the memory state in the note.

Under **Settings > Scheduling > FSRS advanced settings > FSRS-7 weights**, you can see the result of the last fit, start one yourself, enter weights from another optimizer, or go back to the default weights. Weights you entered yourself are replaced by the next automatic fit if that one is better, so turn off **Fit FSRS-7 to your reviews** to keep them.

The weights apply to FSRS-7 cards only. They are a part of the plugin's settings, so they sync to your other devices together with these.

### Settings and Behavior

FSRS rates every card review as **Again**, **Hard**, **Good**, or **Easy**:

- **FSRS desired retention:** target probability of recalling a card when it comes due (default `0.9`, must be greater than `0` and less than `1`). Higher retention means more frequent reviews.
- **Maximum interval in days:** caps how far ahead a card can be scheduled.
- **Short-term learning steps:** enabled automatically (`1m` and `10m` for learning, `10m` for relearning). If you finish all other due cards while a card is waiting on a short-term step, the review view shows a countdown until the next step is due.

SM-2 settings such as Base ease, Easy bonus, Load balancer, and Maximum link contribution do not apply to FSRS cards.

### Switching Between SM-2-OSR and FSRS

Switching algorithms does not rewrite your entire vault at once. Existing cards are converted one by one the next time you review them:

- **SM-2-OSR to FSRS:** the plugin estimates the FSRS-7 memory state from the card's existing interval and ease, then saves the longer FSRS comment format on review. It assumes that the probability of recall drops to 90% on the card's due date, and that the fast stability is 80% of the slow stability, the ratio FSRS-7 uses for new cards. Your following reviews correct this estimate.
- **FSRS back to SM-2-OSR:** the plugin converts the card back into the shorter SM-2 comment format on its next review.

!!! warning "Back up your vault before switching to FSRS"

    FSRS is newer in this plugin and stores more parameters per card than SM-2-OSR. Back up your vault before switching a large collection of flashcards.

!!! warning "Update the plugin on all your devices"

    Versions of the plugin without FSRS-7 can't read FSRS-7 schedules, and overwrite them when you review such a card or a sibling of it.

---

## Start of Day

Under **Settings > Scheduling > Algorithm**, **Start of day** (`HH:MM:SS`, default `00:00:00`) sets when a new review day begins. If you often study past midnight, setting it to `04:00:00` keeps late-night reviews on the previous day instead of rolling over at midnight.

---

## User-Specified Intervals

Fixed user-defined intervals (such as always scheduling `Hard` for 1 day) are not yet implemented. Track progress in [issue #741](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/741).

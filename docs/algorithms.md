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

### Settings and Behavior

FSRS rates every card review as **Again**, **Hard**, **Good**, or **Easy**:

- **FSRS desired retention:** target probability of recalling a card when it comes due (default `0.9`, must be greater than `0` and at most `1`). Higher retention means more frequent reviews.
- **Maximum interval in days:** caps how far ahead a card can be scheduled.
- **Short-term learning steps:** enabled automatically (`1m` and `10m` for learning, `10m` for relearning). If you finish all other due cards while a card is waiting on a short-term step, the review view shows a countdown until the next step is due.

SM-2 settings such as Base ease, Easy bonus, Load balancer, and Maximum link contribution do not apply to FSRS cards.

### Switching Between SM-2-OSR and FSRS

Switching algorithms does not rewrite your entire vault at once. Existing cards are converted one by one the next time you review them:

- **SM-2-OSR to FSRS:** the plugin estimates initial FSRS stability and difficulty from the card's existing interval and ease, then saves the longer FSRS comment format on review.
- **FSRS back to SM-2-OSR:** the plugin converts the card back into the shorter SM-2 comment format on its next review.

!!! warning "Back up your vault before switching to FSRS"

    FSRS is newer in this plugin and stores more parameters per card than SM-2-OSR. Back up your vault before switching a large collection of flashcards.

---

## Start of Day

Under **Settings > Scheduling > Algorithm**, **Start of day** (`HH:MM:SS`, default `00:00:00`) sets when a new review day begins. If you often study past midnight, setting it to `04:00:00` keeps late-night reviews on the previous day instead of rolling over at midnight.

---

## User-Specified Intervals

Fixed user-defined intervals (such as always scheduling `Hard` for 1 day) are not yet implemented. Track progress in [issue #741](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/741).

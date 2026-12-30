# Statistics

View charts of your flashcard schedule and a table of your scheduled notes by opening **Settings > Spaced Repetition > Info > Statistics**.

---

## Period Filter

Use the **Period** dropdown at the top of the Statistics page to change the time window shown in the charts: **Month**, **Quarter**, **Year**, or **Lifetime**.

![Statistics Period filter and Forecast chart](assets/desktop/statistics-forecast-light.png#only-light)
![Statistics Period filter and Forecast chart](assets/desktop/statistics-forecast-dark.png#only-dark)

---

## Flashcard Charts

- **Forecast:** shows how many cards are due on each upcoming day, along with your average reviews per day. Overdue cards are grouped into day `0`.
- **Intervals:** shows the distribution of current card intervals, along with your average and longest interval.
- **Eases:** shows the distribution of card eases and your average ease. Under FSRS, each card's ease is derived from its FSRS difficulty (`1` to `10` maps to `370` down to `130`).
- **Card Types:** pie chart breaking down **New** cards, **Young** cards (interval under 32 days), and **Mature** cards (interval of `32` days or longer), plus total cards. Buried cards are included in these counts, while suspended cards are excluded.

![Intervals chart](assets/desktop/statistics-intervals-light.png#only-light)
![Intervals chart](assets/desktop/statistics-intervals-dark.png#only-dark)

![Card Types chart](assets/desktop/statistics-card-types-light.png#only-light)
![Card Types chart](assets/desktop/statistics-card-types-dark.png#only-dark)

---

## Notes Ease Table

At the bottom of the Statistics page, the **Notes** table lists every scheduled review note alongside its current ease. You can search by note path, sort columns, and page through results.

![Notes ease table](assets/desktop/statistics-notes-light.png#only-light)
![Notes ease table](assets/desktop/statistics-notes-dark.png#only-dark)

---

## Usage History { #usage-history }

Open **Settings > Spaced Repetition > Info > Usage history** to see how you use the plugin:

- The time you spent reviewing today, in the last 7 and 30 days, and in total.
- Your current and longest streak of days with reviews.
- Charts of the time spent and the reviews per day, the answers you gave, and the hours of the day you review at.
- A table of the last 14 days.

The time spent is the time between your actions in a review session. A break of more than 5 minutes between two actions counts as 5 minutes, because you most likely left the review open.

### What Is Recorded

When [Record usage history](user-options.md#usage-history) is on (the default), the plugin logs every action in review sessions, such as showing a card, showing the answer, a review, a skip, a suspension, an undo, and note reviews. Everything stays in your vault.

The history is stored as [JSON Lines](https://jsonlines.org) files. Each device writes its own file per month (for example, `events-2026-11-x7k2p9q1.jsonl`), so syncing the vault doesn't cause conflicts.

By default, the files are in the `history` folder of the plugin's folder (`.obsidian/plugins/obsidian-spaced-repetition/history`). Set **History folder** to store them somewhere else. The existing files are moved to the new folder.

!!! tip

    A folder outside of `.obsidian` is synced like your notes, for example if your sync service skips the plugin folders. Obsidian only shows the `.jsonl` files in the file explorer if **Detect all file extensions** is on (**Settings > Files and links**).

### Using the Review Log

The plugin uses the history to [fit FSRS-7 to your reviews](algorithms.md#fsrs7-fit). It contains the complete review log of each card, so you can also use it with other tools. To read it:

1. Read the lines of all files and sort them by `ts` (milliseconds since the epoch).
2. Apply `action_undone` (ignore the event `undoneEventId`) and `action_redone` (the event `redoneEventId` counts again, at its original time) in that order.
3. Keep the `card_reviewed` events with `mode` set to `review`. Reviews in cram mode don't change the schedule.
4. Group them by `cardId`.

Each review has the `response` (`again`, `hard`, `good`, `easy`, or `reset`) and the schedule before and after it (`scheduleBefore`, `scheduleAfter`). For FSRS cards, `recallProbability` is the probability of recall that FSRS predicted right before the review. After a `reset`, the card starts over as a new card. If the first review of a card has `isNew` set to `false`, the card was already reviewed before its history was recorded. If the last review in `scheduleBefore` is later than the previous event of the card, reviews in between are missing, for example because they were done with an older plugin version. If it is earlier, the history is complete, but a change of the note was lost, for example in a sync conflict.

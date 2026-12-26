# Review Reminders

Review reminders periodically check whether you have new or due flashcards waiting and alert you in Obsidian. Reminders check flashcards only (not whole-note review queues).

---

## Enabling and Configuring Reminders

Open **Settings > Scheduling > Review reminders** and turn on **Review reminders**.

| Setting | Default | What It Does |
| --- | --- | --- |
| **Review reminders** | Off | Turns periodic flashcard reminders on or off. |
| **Check immediately on startup** | Off | Runs one check right after Obsidian finishes loading instead of waiting for the first interval. |
| **Reminder interval (minutes)** | `5` | How often to check for new or due flashcards (`1` to `1440` minutes). |
| **Reminder message** | Empty | Custom text shown in the reminder notice. Leave empty to use the default message. |
| **Automatically open review** | On | Opens the flashcard review view automatically when a reminder fires. Turn off if you only want a notification. |
| **Show notice when reminding** | On | Shows a temporary Obsidian notice when cards are ready. |
| **Play sound when reminding** | On | Plays a short alert tone when a reminder fires (desktop only). |
| **Bounce dock icon when reminding** | On | Bounces Obsidian's dock icon when a reminder fires (desktop only). |

---

## When Reminders Pause Automatically

Reminders are designed to avoid interrupting active work. A reminder check is skipped when:

- The flashcard review modal or tab is already open or in focus.
- You are actively typing inside a note editor, text box, or input field.
- A vault sync is already in progress.
- No new or due flashcards remain to review.

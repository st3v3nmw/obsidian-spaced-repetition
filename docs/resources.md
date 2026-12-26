# Spaced Repetition Guides

Good spaced repetition depends more on how you write your cards and notes than on algorithm settings. These guides cover how to write better cards and notes.

---

## General

- [How to Remember Anything Forever-ish by Nicky Case](https://ncase.me/remember/): an interactive visual introduction to the forgetting curve and spaced repetition.
- [Spaced Repetition for Efficient Learning by Gwern](https://www.gwern.net/Spaced-repetition/): a thorough look at the research, trade-offs, and long-term habits behind spaced repetition.
- [20 Rules of Formulating Knowledge by Dr. Piotr Wozniak](https://supermemo.guru/wiki/20_rules_of_knowledge_formulation): classic practical rules for writing clear, atomic flashcards.

---

## Flashcards

- [PRODUCTIVELY Learning New Things Using Obsidian by @FromSergio :fontawesome-brands-youtube:{ .youtube }](https://youtu.be/DwSNZEW6jCU)

General tips for writing flashcards in Obsidian:

- Keep each card focused on one fact or idea. Short prompts are faster to review and easier to recall accurately.
- Understand the material before turning it into cards. Spaced repetition reinforces memory, but it does not replace initial understanding.
- Add brief context when a prompt would otherwise be ambiguous out of its note, or enable **Show context in cards** in **Settings > User Interface**.
- Rewrite or suspend cards that repeatedly feel vague or frustrating.

---

## Notes

Notes work best for review when you engage with them actively instead of just rereading them:

- Keep notes atomic so each note focuses on a single concept.
- Link related notes together. The SM-2-OSR note scheduler uses your vault's link graph (PageRank) to prioritize central notes.
- Start reviewing a note only after you understand the core idea.
- Test yourself actively during each review, such as explaining the concept in your own words (the [Feynman technique](https://fs.blog/2021/02/feynman-learning-technique/)) or refining the note with new examples.

### Incremental Writing

You can also use whole-note review for a writing inbox, inspired by [Andy Matuschak's spaced repetition writing inbox](https://notes.andymatuschak.org/z7iCjRziX6V6unNWL81yc2dJicpRw2Cpp9MfQ) (originally suggested for this plugin in [issue #15](https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/15)).

Videos walking through this workflow in Obsidian:

- English: [Obsidian: inbox review with spaced repetition by @aviskase :fontawesome-brands-youtube:{ .youtube }](https://youtu.be/zG5r7QIY_TM)
- Russian (русский): [Разгребатель инбокса заметок как у Andy Matuschak в Obsidian by @YuliyaBagriy_ru :fontawesome-brands-youtube:{ .youtube }](https://youtu.be/CF6SSHB74cs)

In a writing inbox, you tag draft notes with `#review` (or a dedicated subtag like `#review/inbox`) and use the three review ratings to decide how soon to revisit each draft:

- **Hard** (shorter interval): you made fruitful progress and want to keep working on the draft soon.
- **Good** (moderate interval): you skipped the draft for now and want to see it again later.
- **Easy** (longer interval): the draft felt unfruitful or low priority, so push it further out.
- **Remove the `#review` tag**: the note is finished (for example, promoted to an evergreen note) and no longer needs spaced-repetition prompts.

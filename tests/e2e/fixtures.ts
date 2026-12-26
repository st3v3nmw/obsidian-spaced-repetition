import type { DeckCounts } from "./helpers";

// Expected counts for tests/e2e/vaults/study. "later" is scheduled but not due; suspended cards are not counted.

export const DECKS: Record<string, DeckCounts> = {
    africa: { due: 3, new: 1, later: 1, total: 5 },
    europe: { due: 0, new: 0, later: 4, total: 4 },
    cells: { due: 1, new: 2, later: 1, total: 4 },
    genetics: { due: 0, new: 3, later: 0, total: 3 },
    verbs: { due: 1, new: 2, later: 2, total: 5 },
    vocabulary: { due: 0, new: 4, later: 0, total: 4 },
    exams: { due: 0, new: 2, later: 0, total: 2 },
    "card-types": { due: 0, new: 19, later: 0, total: 19 },
};

export const ALL_DECKS: DeckCounts = { due: 5, new: 33, later: 8, total: 46 };

// Cards each Card Types note produces under the default settings.
export const CARD_TYPES: Record<string, number> = {
    "single-line": 2,
    "single-line-reversed": 4,
    multiline: 2,
    "multiline-reversed": 2,
    cloze: 2,
    "cloze-hint": 2,
    "cloze-numbered": 2,
    "cloze-math": 2,
    "multiple-choice": 1,
};

// Ignored by default: the Excalidraw drawing.
export const IGNORED_DECKS = ["diagrams"];

export const NOTES = {
    overdue: { path: "Reading/How Tides Work.md", interval: 4, ease: 250 },
    dueToday: { path: "Reading/Sourdough Starter Basics.md", interval: 6, ease: 260 },
    dueLater: {
        path: "Reading/Introduction to Public-Key Cryptography.md",
        interval: 15,
        ease: 270,
    },
    newlyTagged: "Reading/Home Network Basics.md",
    newArchived: "Reading/Archive/Old Reading List.md",
    otherTag: "Reading/Notes on Urban Beekeeping.md",
};

export const FILES = {
    africa: "Flashcards/Geography/Africa.md",
    europe: "Flashcards/Geography/Europe.md",
    cells: "Flashcards/Biology/Cell Biology.md",
    genetics: "Flashcards/Biology/Genetics.md",
    verbs: "Flashcards/Languages/French/Verbs.md",
    vocabulary: "Flashcards/Languages/French/Vocabulary.md",
};

// From the 13 scheduled cards (5 due, 8 later).
export const STATISTICS = {
    totalCards: 46,
    averageInterval: "27.9 day(s)",
    longestInterval: "6.6 month(s)",
    averageEase: "262",
};

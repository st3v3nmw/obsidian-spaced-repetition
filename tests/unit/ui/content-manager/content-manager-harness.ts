import { QuestionPostponementList } from "src/data/data-structures/card/questions/question-postponement-list";
import { DeckTreeFilter } from "src/data/data-structures/deck/deck";
import {
    DeckOrder,
    DeckTreeIterator,
    RepItemOrder,
} from "src/data/data-structures/deck/deck-tree-iterator";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";
import { HistoryRecorder } from "src/history/history-recorder";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { SRAlgorithm } from "src/scheduling/algorithms/base/sr-algorithm";
import { CardDueDateHistogram } from "src/scheduling/due-date-histogram";
import {
    FlashcardReviewMode,
    FlashcardReviewSequencer,
} from "src/scheduling/flashcard-review-sequencer";
import ContentManager, {
    SessionData,
} from "src/ui/obsidian-ui-components/content-container/content-manager";

import { InMemoryHistoryStore } from "../../helpers/in-memory-history-store";
import { UnitTestSRFile } from "../../helpers/unit-test-file";
import { unitTestSetupStandardDataStoreAlgorithm } from "../../helpers/unit-test-setup";
import { SampleItemDecks } from "../../sample-items";

// What the user sees: the front of the card (or "[deck list]") now, and all of them so far
export const ui = { shown: [] as string[], screen: "" };
export const notices: string[] = [];

// The edit window and the confirmation window that are open, if any
export const dialogs = {
    save: null as ((text: string) => void) | null,
    cancel: null as (() => void) | null,
    confirm: null as (() => Promise<void>) | null,
};

export function editModalMock() {
    return {
        FlashcardEditModal: {
            Prompt: () =>
                new Promise<string>((resolve, reject) => {
                    dialogs.save = resolve;
                    dialogs.cancel = () => reject(new Error("No input provided."));
                }),
        },
    };
}

export function confirmationModalMock() {
    return {
        ConfirmationModal: class {
            constructor(...args: unknown[]) {
                dialogs.confirm = args[args.length - 1] as () => Promise<void>;
            }
            open() {}
        },
    };
}

function show(screen: string): void {
    ui.screen = screen;
    ui.shown.push(screen);
}

export function deckContainerMock() {
    return {
        DeckContainer: class {
            closeList() {}
            setUndoAvailable() {}
            showList() {
                show("[deck list]");
            }
        },
    };
}

export function cardContainerMock() {
    return {
        CardContainer: class {
            closeSession() {}
            setUndoAvailable() {}
            async openSession(sessionData: SessionData) {
                show(sessionData.cardData.currentCard.front);
            }
            async drawCardFront(sessionData: SessionData) {
                show(sessionData.cardData.currentCard.front);
            }
            async drawBack() {}
        },
    };
}

/**
 * A review session over the cards of one note, with the real ContentManager, sequencer and iterator. Only Obsidian and
 * the two containers that draw the cards and the deck list are replaced.
 */
export class Harness {
    settings: SRSettings;
    file: UnitTestSRFile;
    store = new InMemoryHistoryStore();
    postponed: QuestionPostponementList;
    mode = FlashcardReviewMode.Review;
    private cm: ContentManager;
    private recordings: Promise<void>[] = [];

    constructor(
        text: string,
        private cardOrder: RepItemOrder = RepItemOrder.DueFirstSequential,
        settings: Partial<SRSettings> = {},
    ) {
        this.settings = { ...DEFAULT_SETTINGS, ...settings };
        unitTestSetupStandardDataStoreAlgorithm(this.settings);
        this.file = new UnitTestSRFile(text, "note.md");
        this.postponed = new QuestionPostponementList(null, this.settings, []);
        ui.shown = [];
        ui.screen = "";
        notices.length = 0;
        dialogs.save = dialogs.cancel = dialogs.confirm = null;
    }

    async loadReviewQueue(): Promise<FlashcardReviewSequencer> {
        const histogram = new CardDueDateHistogram();
        const seq = new FlashcardReviewSequencer(
            this.mode,
            new DeckTreeIterator(
                {
                    repItemOrder: this.cardOrder,
                    deckOrder: DeckOrder.PrevDeckComplete_Sequential,
                },
                null,
            ),
            this.settings,
            SRAlgorithm.getInstance(),
            this.postponed,
            histogram,
        );
        const tree = await SampleItemDecks.createDeckFromFile(this.file, new TopicPath(["Root"]));
        histogram.calculateFromDeckTree(tree);
        const remaining =
            this.mode === FlashcardReviewMode.Cram
                ? tree
                : DeckTreeFilter.filterForRemainingRepItems(this.postponed, tree, this.mode);
        seq.setDeckTree(tree, remaining);
        return seq;
    }

    async open(): Promise<this> {
        const uiManager = {
            uiState: 0,
            setSRViewInFocus() {},
            setUIState(s: number) {
                this.uiState = s;
            },
            getSRInFocusState: () => true,
        };
        const plugin = {
            fsrs7Fitter: { updateIfDue: () => Promise.resolve() },
            uiManager,
            isInitialized: true,
            dataManager: {
                data: { settings: this.settings },
                osrCore: { questionPostponementList: this.postponed },
            },
            historyRecorder: new HistoryRecorder(this.store, "dev1", () => true),
        };
        const loader = {
            getReviewMode: () => this.mode,
            setReviewMode: (m: FlashcardReviewMode) => (this.mode = m),
            getSingleNote: (): null => null,
            loadReviewQueue: () => this.loadReviewQueue(),
        };
        this.cm = new ContentManager(
            {} as never,
            plugin as never,
            loader as never,
            this.settings,
            document.createElement("div"),
        );
        const record = this.cm["_recordCardEventInTurn"].bind(this.cm) as (
            ...args: unknown[]
        ) => Promise<void>;
        this.cm["_recordCardEventInTurn"] = (...args: unknown[]) => {
            const recording = record(...args);
            this.recordings.push(recording);
            return recording;
        };
        await this.settled(this.cm.open());
        return this;
    }

    /**
     * Waits for the action, and for what is recorded after it without making the user wait. Throws the errors of both.
     */
    private async settled(action: Promise<void>): Promise<void> {
        try {
            await action;
        } finally {
            await Promise.all(this.recordings.splice(0));
        }
    }

    async review(...responses: ReviewResponse[]): Promise<void> {
        for (const response of responses) await this.settled(this.cm._processReview(response));
    }

    async skip(): Promise<void> {
        await this.settled(this.cm._skipCurrentCard());
    }

    async editCard(): Promise<void> {
        await this.settled(this.cm["_doEditQuestionText"]());
    }

    async deleteCard(): Promise<void> {
        await this.settled(this.cm._deleteCurrentCard());
    }

    async resetCard(): Promise<void> {
        await this.settled(this.cm["_resetCurrentCard"]());
    }

    async showAnswer(): Promise<void> {
        await this.settled(this.cm._showAnswer());
    }

    async undo(times: number = 1): Promise<void> {
        for (let i = 0; i < times; i++) await this.settled(this.cm._undoLastAction());
    }

    async redo(times: number = 1): Promise<void> {
        for (let i = 0; i < times; i++) await this.settled(this.cm._redoLastUndoneAction());
    }

    async showDecks(): Promise<void> {
        await this.settled(this.cm["_showDecksList"]());
    }

    async changeMode(mode: FlashcardReviewMode): Promise<void> {
        await this.settled(this.cm["_changeReviewMode"](mode));
    }

    async startDeck(): Promise<void> {
        await this.settled(
            this.cm["_startReviewOfDeck"](this.cm["reviewSequencer"].originalDeckTree),
        );
    }
}

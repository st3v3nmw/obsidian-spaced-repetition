import { App, MarkdownView, Notice, Platform } from "obsidian";

import { DataManager } from "src/data/data-manager";
import { Card } from "src/data/data-structures/card/card";
import { Question } from "src/data/data-structures/card/questions/question";
import { Deck } from "src/data/data-structures/deck/deck";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { ISerializedScheduleEntry } from "src/data/plugin-data";
import { SRSettings } from "src/data/settings";
import {
    CardRef,
    CardReviewedPayload,
    CardSkippedPayload,
    CardSuspendedPayload,
    formatDeckForHistory,
    HistoryEventBase,
    HistoryEventPayload,
    reviewModeName,
    reviewResponseName,
} from "src/history/history-events";
import { generateSessionId } from "src/history/history-recorder";
import { t } from "src/lang/helpers";
import SRPlugin from "src/main";
import { Note } from "src/note/note";
import { RepItemScheduleInfo } from "src/scheduling/algorithms/base/rep-item-schedule-info";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import {
    DeckStats,
    FlashcardReviewMode,
    IFlashcardReviewSequencer,
    ReviewUndoSnapshot,
} from "src/scheduling/flashcard-review-sequencer";
import { CardContainer } from "src/ui/obsidian-ui-components/content-container/card-container/card-container";
import CardInfoNotice from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/card-info-notice";
import { DeckContainer } from "src/ui/obsidian-ui-components/content-container/deck-container/deck-container";
import { ConfirmationModal } from "src/ui/obsidian-ui-components/modals/confirmation-modal";
import { FlashcardEditModal } from "src/ui/obsidian-ui-components/modals/edit-modal";
import { ReviewQueueLoader } from "src/ui/review-queue-loader";
import { UIManager, UIState } from "src/ui/ui-manager";
import EmulatedPlatform from "src/utils/platform-detector";

export enum ContentState {
    Deck,
    CardFront,
    CardBack,
    Closed,
}

export enum CardState {
    Front,
    Back,
    Closed,
}

export interface CardData {
    currentCard: Card | null;
    currentCardState: CardState;
}

export interface DeckData {
    chosenDeck: Deck;
    currentDeck: Deck | null;
    previousDeck: Deck | null;
    currentDeckTotalCardsInQueue: number;
    currentDeckStats: DeckStats | null;
    previousDeckStats: DeckStats | null;
    chosenDeckStats: DeckStats;
}

export interface SessionData {
    cardData: CardData;
    deckData: DeckData;

    totalDecksInSession: number;
    totalCardsInSession: number;

    currentQuestion: Question;
    currentNote: Note;
}

type UndoableEvent = HistoryEventBase &
    (CardReviewedPayload | CardSkippedPayload | CardSuspendedPayload);

/**
 * An action on the current card that can be undone and redone (review, reset, skip, suspend).
 */
type UndoableAction =
    | { type: "card_reviewed"; response: ReviewResponse }
    | { type: "card_skipped" }
    | { type: "card_suspended" };

interface ReviewUndoEntry {
    snapshot: ReviewUndoSnapshot;
    // The review queue the action happened in, and its mode. Undo & redo go back to it, even if another queue was
    // loaded since (e.g. after finishing a deck).
    reviewMode: FlashcardReviewMode;
    sequencer: IFlashcardReviewSequencer;
    chosenDeckTopicPath: TopicPath;
    action: UndoableAction;
    // The recorded history event, null if recording the usage history is disabled
    event: UndoableEvent | null;
}

// Undo is available for this many of the latest actions
const MAX_UNDO_ENTRIES = 100;

function serializeSchedule(
    scheduleInfo: RepItemScheduleInfo | null,
): ISerializedScheduleEntry | null {
    return scheduleInfo === null ? null : scheduleInfo.serializeSchedule();
}

// TODO: Refactor/integrate this code with the backend

/**
 * Manages the content of the deck and flashcard views, by determining their behavior.
 *
 * @method open - Opens the content manager, loading the review queue and initializing the deck and flashcard views.
 * @method close - Closes the content manager, shutting down the deck and flashcard views.
 */
export default class ContentManager {
    private app: App;
    private plugin: SRPlugin;
    private uiManager: UIManager;
    private dataManager: DataManager;
    private reviewSequencer: IFlashcardReviewSequencer | null = null;
    private settings: SRSettings;
    private reviewMode: FlashcardReviewMode;
    private deckContainer: DeckContainer;
    private cardContainer: CardContainer;

    private reviewQueueLoader: ReviewQueueLoader;
    private sessionData: SessionData | null = null;

    private lastPressedOnProcessReview: number = 0;
    private pendingResumeTimeout: number | null = null;

    // Usage history
    private sessionId: string | null = null;
    private cardShownAt: number | null = null;
    // Changes whenever another card (or the same card again) is shown
    private shownCount: number = 0;
    private answerShownAt: number | null = null;

    // Latest action last
    private undoStack: ReviewUndoEntry[] = [];
    // Latest undone action last
    private redoStack: ReviewUndoEntry[] = [];
    // After an undo: the cards that were shown after the undone actions, next one last. Answering the card again
    // continues with them, even if the cards are in random order.
    private upcomingCards: Card[] = [];
    // Actions that change the review queue (review, skip, suspend, undo) run one after another
    private actionQueue: Promise<void> = Promise.resolve();

    constructor(
        app: App,
        plugin: SRPlugin,
        reviewQueueLoader: ReviewQueueLoader,
        settings: SRSettings,
        parentEl: HTMLElement,
        closeModal?: () => void,
    ) {
        this.app = app;
        this.plugin = plugin;
        this.reviewQueueLoader = reviewQueueLoader;
        this.settings = settings;
        this.reviewMode = reviewQueueLoader.getReviewMode();

        this.uiManager = this.plugin.uiManager;
        this.dataManager = this.plugin.dataManager;

        this.deckContainer = new DeckContainer(
            parentEl,
            this._fireAndForget(this._changeReviewMode.bind(this)),
            this._fireAndForget(this._startReviewOfDeck.bind(this)),
            () => this._undoLastAction(),
            closeModal,
        );

        this.cardContainer = new CardContainer(
            this.app,
            this.plugin,
            this.settings,
            parentEl,
            this._fireAndForget(this._deleteCurrentCard.bind(this)),
            this._showDecksList.bind(this),
            this._fireAndForget(this._doEditQuestionText.bind(this)),
            this._fireAndForget(this._resetCurrentCard.bind(this)),
            this._processReview.bind(this),
            this._fireAndForget(this._skipCurrentCard.bind(this)),
            () => this._suspendCurrentCard(),
            this._fireAndForget(this._showAnswer.bind(this)),
            this._jumpToCurrentCard.bind(this),
            this._displayCurrentCardInfoNotice.bind(this),
            () => this._undoLastAction(),
            () => this._redoLastUndoneAction(),
            closeModal,
        );
        this._updateUndoAvailability();
    }

    public close() {
        this._clearPendingResumeTimeout();
        activeDocument.removeEventListener("keydown", this._undoKeydownHandler);
        this.uiManager.setSRViewInFocus(false);
        this.deckContainer.closeList();
        this.cardContainer.closeSession();
        this.uiManager.setUIState(UIState.Closed);
        if (this.sessionId !== null) {
            void this._recordEvent({ type: "session_ended" });
        }
        void this.plugin.fsrs7Fitter.updateIfDue();
    }

    public async open() {
        this.sessionId = generateSessionId();
        const singleNote = this.reviewQueueLoader.getSingleNote();
        await this._recordEvent({
            type: "session_started",
            mode: reviewModeName(this.reviewMode),
            singleNotePath: singleNote === null ? null : singleNote.path,
        });
        activeDocument.addEventListener("keydown", this._undoKeydownHandler);

        // Prepare a review queue to display
        this.reviewSequencer = await this.reviewQueueLoader.loadReviewQueue();

        // Determine if the card view should be opened immediately
        const subdecksWithCardsInQueue: Deck[] = this.reviewSequencer.getSubDecksWithCardsInQueue(
            this.reviewSequencer.originalDeckTree,
        );

        let openImmediately: boolean = false;
        let deckWithCards: Deck | null = null;

        // Loop through all decks and determine if any have cards in queue
        for (const subdeck of subdecksWithCardsInQueue) {
            const subdeckStats = this.reviewSequencer.getDeckStats(subdeck.getTopicPath());

            if (
                openImmediately &&
                (subdeckStats.cardsInQueueOfThisDeckCount ||
                    this.reviewMode === FlashcardReviewMode.Cram)
            ) {
                openImmediately = false;
                break;
            }

            if (
                subdeckStats.cardsInQueueOfThisDeckCount ||
                this.reviewMode === FlashcardReviewMode.Cram
            ) {
                openImmediately = true;
                deckWithCards = subdeck;
            }
        }

        if (openImmediately && deckWithCards !== null) {
            await this._reviewDeck(deckWithCards);
        } else {
            await this._showDecksList();
        }
    }

    // MARK: Content Manager

    private async _showDecksList(reloadReviewQueue: boolean = false): Promise<void> {
        // Invalidate queued key presses before a reload can select an unseen card.
        this.shownCount++;
        this._clearPendingResumeTimeout();
        if (reloadReviewQueue) {
            this.reviewSequencer = await this.reviewQueueLoader.loadReviewQueue();
        }
        if (this.reviewSequencer === null) return;
        this.cardContainer.closeSession();
        this.uiManager.setUIState(UIState.DeckList);
        this.deckContainer.showList(this.reviewSequencer, this.settings, this.reviewMode);
        // Leaving the cards ends the chance to redo, the cards may be reviewed in a different order now
        this._clearRedoStack();
        this.upcomingCards = [];
        await this._recordEvent({ type: "deck_list_shown" });
        void this.plugin.fsrs7Fitter.updateIfDue();
    }

    private async _reviewDeck(deck: Deck): Promise<void> {
        this.deckContainer.closeList();
        this.sessionData = this._getNewSessionData(deck);
        if (this.sessionData === null) return;
        this.uiManager.setUIState(UIState.CardFront);
        this._markCardShown();
        await this.cardContainer.openSession(this.sessionData, this.settings);
        this._updateUndoAvailability();
        this._recordCardShown();
    }

    private async _showNextCard(): Promise<void> {
        if (this.sessionData === null || this.reviewSequencer === null) {
            await this._showDecksList(true);
            return;
        }

        if (!this.reviewSequencer.hasCurrentCard) {
            // TODO: Re-enable pending state, once it is more integrated with the rest of the ui & once data refreshing is better implemented
            // if (this.reviewSequencer.hasPendingCards) {
            //     await this._showPendingState();
            // } else {
            //     await this._showDecksList(true);
            // }
            await this._showDecksList(true);
            return;
        }

        if (this.reviewSequencer.currentDeck === null) {
            await this._showDecksList(true);
            return;
        }

        const chosenDeckStats = this.reviewSequencer.getDeckStats(
            this.sessionData.deckData.chosenDeck.getTopicPath(),
        );
        this.sessionData.deckData.chosenDeckStats = chosenDeckStats;

        this.sessionData.deckData.previousDeck = this.sessionData.deckData.currentDeck;
        this.sessionData.deckData.previousDeckStats = this.sessionData.deckData.currentDeckStats;

        this.sessionData.deckData.currentDeck = this.reviewSequencer.currentDeck;

        const currentDeckStats = this.reviewSequencer.getDeckStats(
            this.reviewSequencer.currentDeck.getTopicPath(),
        );
        this.sessionData.deckData.currentDeckStats = currentDeckStats;

        if (this.sessionData.deckData.previousDeck !== this.sessionData.deckData.currentDeck) {
            this.sessionData.deckData.currentDeckTotalCardsInQueue =
                currentDeckStats.cardsInQueueOfThisDeckCount;
        }

        this.sessionData.currentNote = this.reviewSequencer.currentNote;
        this.sessionData.currentQuestion = this.reviewSequencer.currentQuestion;

        this.sessionData.cardData.currentCard = this.reviewSequencer.currentCard;
        this.uiManager.setUIState(UIState.CardFront);
        this.sessionData.cardData.currentCardState = CardState.Front;

        if (
            this.sessionData.cardData.currentCard !== null &&
            this.sessionData.cardData.currentCard !== undefined
        ) {
            this._markCardShown();
            await this.cardContainer.drawCardFront(this.sessionData, this.settings);
            this._updateUndoAvailability();
            this._recordCardShown();
        } else {
            await this._showDecksList(true);
        }
    }

    private async _showPendingState(): Promise<void> {
        if (this.reviewSequencer === null) return;
        this._clearPendingResumeTimeout();
        const nextPendingDueUnix = this.reviewSequencer.nextPendingDueUnix;
        if (nextPendingDueUnix === null) {
            await this._showDecksList(true);
            return;
        }

        this.uiManager.setUIState(UIState.CardFront);
        this.cardContainer.drawPendingState(nextPendingDueUnix);

        const delayMs = Math.max(0, nextPendingDueUnix - Date.now());
        this.pendingResumeTimeout = window.setTimeout(() => {
            if (this.reviewSequencer === null) return;
            this.reviewSequencer.refreshCurrentDeck();
            void this._showNextCard();
        }, delayMs + 50);
    }

    private _getNewSessionData(deck: Deck): SessionData | null {
        if (this.reviewSequencer === null) return null;
        const chosenDeckStats = this.reviewSequencer.getDeckStats(deck.getTopicPath());
        const totalCardsInSession: number = chosenDeckStats.cardsInQueueCount;
        const totalDecksInSession: number = chosenDeckStats.decksInQueueOfThisDeckCount;
        const currentCardState: CardState = CardState.Front;

        const currentDeckStats =
            this.reviewSequencer.currentDeck === null
                ? null
                : this.reviewSequencer.getDeckStats(
                      this.reviewSequencer.currentDeck.getTopicPath(),
                  );

        return {
            cardData: {
                currentCard: this.reviewSequencer.currentCard,
                currentCardState,
            },
            deckData: {
                chosenDeck: deck,
                currentDeck: this.reviewSequencer.currentDeck,
                previousDeck: null,
                currentDeckTotalCardsInQueue:
                    currentDeckStats === null ? 0 : currentDeckStats.cardsInQueueOfThisDeckCount,
                currentDeckStats: currentDeckStats,
                previousDeckStats: null,
                chosenDeckStats: chosenDeckStats,
            },
            totalCardsInSession,
            totalDecksInSession,
            currentQuestion: this.reviewSequencer.currentQuestion,
            currentNote: this.reviewSequencer.currentNote,
        };
    }

    // MARK: Card button handlers

    public async _deleteCurrentCard(): Promise<void> {
        if (
            this.sessionData === null ||
            this.reviewSequencer === null ||
            this.dataManager.data === null
        )
            return;

        const timeNow = Date.now();
        if (
            this.lastPressedOnProcessReview &&
            timeNow - this.lastPressedOnProcessReview <
                this.dataManager.data.settings.reviewButtonDelay
        ) {
            return;
        }
        this.lastPressedOnProcessReview = timeNow;

        if (!(await this._isShownCardSettled())) return;

        const shownCount: number = this.shownCount;
        new ConfirmationModal(
            this.app,
            t("DELETE_CARD"),
            t("DELETE_CARD_CONFIRMATION"),
            undefined,
            () =>
                this._runSerialized(async () => {
                    const ref = await this._withFailureNotice("SAVE_FAILED", async () => {
                        this._assertCardStillShown(shownCount);
                        const recorder = this.plugin.historyRecorder;
                        // Before the card is deleted, as this writes an id to the note if the card has none
                        const cardRef: CardRef | null = recorder.enabled
                            ? await recorder.cardRef(
                                  this._getCurrentCard(),
                                  this._getCurrentDeckTopicPath(),
                              )
                            : null;
                        await this.reviewSequencer.deleteCurrentCardFromNote();
                        return cardRef;
                    });
                    try {
                        if (ref !== null) await this._recordEvent({ type: "card_deleted", ...ref });
                    } finally {
                        await this._showNextCard();
                    }
                }),
        ).open();
    }

    private async _resetCurrentCard(): Promise<void> {
        if (!(await this._isShownCardSettled())) return;

        new ConfirmationModal(
            this.app,
            t("DELETE_SCHEDULING_DATA_OF_CURRENT_CARD"),
            t("CONFIRM_SCHEDULING_DATA_DELETION_OF_CURRENT_CARD"),
            t("SCHEDULING_DATA_DELETION_IN_PROGRESS_OF_CURRENT_CARD"),
            () => this._processReview(ReviewResponse.Reset),
        ).open();
    }

    public async _showAnswer() {
        if (this.sessionData === null) return;

        const timeNow = Date.now();
        if (
            this.lastPressedOnProcessReview &&
            timeNow - this.lastPressedOnProcessReview <
                this.dataManager.data.settings.reviewButtonDelay
        ) {
            return;
        }
        this.lastPressedOnProcessReview = timeNow;

        // Read before drawing: the card can be answered while its back is still being rendered
        const card: Card = this._getCurrentCard();
        const deck: TopicPath | null = this._getCurrentDeckTopicPath();
        const msSinceCardShown: number = this._msSince(this.cardShownAt, "card shown");
        this.answerShownAt = Date.now();

        this.uiManager.setUIState(UIState.CardBack);
        this.sessionData.cardData.currentCardState = CardState.Back;

        await this.cardContainer.drawBack(
            this.sessionData,
            this.reviewMode,
            this.settings,
            this._determineButtonSchedule.bind(this),
        );

        await this._recordCardEventInTurn(card, deck, (ref) => ({
            type: "answer_shown",
            ...ref,
            msSinceCardShown,
        }));
    }

    private async _doEditQuestionText(): Promise<void> {
        if (this.reviewSequencer === null || !(await this._isShownCardSettled())) return;
        const shownCount: number = this.shownCount;
        const currentQ: Question = this.reviewSequencer.currentQuestion;

        const editing: Promise<string> = FlashcardEditModal.Prompt(
            this.app,
            this.settings,
            this.reviewSequencer.currentCard,
            // Just the question/answer text; without any preceding topic tag
            currentQ.questionText.actualQuestion,
            currentQ.questionText.textDirection,
        );
        const currentUIState = this.uiManager.uiState;
        this.uiManager.setUIState(UIState.EditModal);
        let modifiedCardText: string;
        try {
            modifiedCardText = await editing;
        } catch {
            // The edit was cancelled
            return;
        } finally {
            // Unless the review was closed in the meantime
            if (this.uiManager.uiState === UIState.EditModal) {
                this.uiManager.setUIState(currentUIState);
            }
        }

        await this._runSerialized(async () => {
            await this._withFailureNotice("SAVE_FAILED", async () => {
                this._assertCardStillShown(shownCount);
                await this.reviewSequencer.updateCurrentQuestionTextAndCards(modifiedCardText);
            });
            await this._recordCardEvent(
                this._getCurrentCard(),
                this._getCurrentDeckTopicPath(),
                (ref) => ({ type: "card_edited", ...ref }),
            );
        });

        if (this.sessionData === null) return;
        if (this.uiManager.uiState === UIState.CardFront) {
            await this.cardContainer.drawCardFront(this.sessionData, this.settings);
        } else if (this.uiManager.uiState === UIState.CardBack) {
            await this.cardContainer.drawBack(
                this.sessionData,
                this.reviewMode,
                this.settings,
                this._determineButtonSchedule.bind(this),
            );
        }
    }

    public async _jumpToCurrentCard(): Promise<void> {
        if (this.reviewSequencer === null) return;
        const currentQuestion = this.reviewSequencer.currentQuestion;
        if (!currentQuestion) return;
        await this._recordCardEventInTurn(
            this._getCurrentCard(),
            this._getCurrentDeckTopicPath(),
            (ref) => ({ type: "card_opened_in_note", ...ref }),
        );

        if (
            (!this.settings.openViewInNewTab &&
                !(Platform.isMobile || EmulatedPlatform().isMobile)) ||
            (!this.settings.openViewInNewTabMobile &&
                (Platform.isMobile || EmulatedPlatform().isMobile))
        ) {
            new Notice("Note was opened in new tab in the background");
        }

        const file = currentQuestion.note.file.tfile;
        const blockId = currentQuestion.questionText.obsidianBlockId;
        const line = Math.max(0, currentQuestion.lineNo ?? 0);

        if (blockId) {
            await this.app.workspace.openLinkText(`${file.path}#${blockId}`, file.path, false);
            return;
        }

        // If the file is already open in another leaf, open it in the current one to prevent duplicates
        const existingLeaf = this.app.workspace.getLeavesOfType("markdown").find((leaf) => {
            const view = leaf.view as MarkdownView;
            return view.file?.path === file.path;
        });

        if (existingLeaf) {
            await existingLeaf.openFile(file, { eState: { line } });
            this.app.workspace.setActiveLeaf(existingLeaf);
            const markdownView = existingLeaf.view as MarkdownView;
            if (markdownView?.editor) {
                markdownView.editor.setCursor({ line, ch: 0 });
                markdownView.editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch: 0 } });
            }
            return;
        }

        const leaf = this.app.workspace.getLeaf("tab");
        await leaf.openFile(file, { eState: { line } });

        const markdownView = leaf.view as MarkdownView;
        if (markdownView?.editor) {
            markdownView.editor.setCursor({ line, ch: 0 });
            markdownView.editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch: 0 } });
        }
    }

    public async _skipCurrentCard() {
        if (this.reviewSequencer === null) return;
        await this._runForShownCard({ type: "card_skipped" });
    }

    public async _suspendCurrentCard(): Promise<void> {
        if (this.reviewSequencer === null)
            throw new Error("Cannot suspend card: no review session is open");

        const timeNow = Date.now();
        if (
            timeNow - this.lastPressedOnProcessReview <
            this.dataManager.data.settings.reviewButtonDelay
        ) {
            return;
        }
        this.lastPressedOnProcessReview = timeNow;

        await this._runForShownCard({ type: "card_suspended" });
    }

    private _displayCurrentCardInfoNotice() {
        if (this.sessionData === null) return;
        new CardInfoNotice(
            this.sessionData.cardData.currentCard.scheduleInfo,
            this.sessionData.currentNote.file.path,
        );
        void this._recordCardEventInTurn(
            this._getCurrentCard(),
            this._getCurrentDeckTopicPath(),
            (ref) => ({ type: "card_info_viewed", ...ref }),
        );
    }

    public async _processReview(response: ReviewResponse): Promise<void> {
        if (this.reviewSequencer === null) return;
        const timeNow = Date.now();
        if (
            timeNow - this.lastPressedOnProcessReview <
            this.dataManager.data.settings.reviewButtonDelay
        ) {
            return;
        }
        this.lastPressedOnProcessReview = timeNow;

        await this._runForShownCard({ type: "card_reviewed", response });
    }

    /**
     * Performs the action, unless another card is shown by the time it is its turn (e.g. a key pressed twice while the
     * first press is still being saved).
     */
    private _runForShownCard(action: UndoableAction): Promise<void> {
        const shownCount: number = this.shownCount;
        return this._runSerialized(async () => {
            if (shownCount !== this.shownCount) return;
            const state = this.uiManager.uiState;
            if (state === UIState.CardFront || state === UIState.CardBack) {
                await this._performAction(action);
            }
        });
    }

    /**
     * Waits until the previous action is saved. If that shows another card, a dialog opened now would be about a card that
     * the user didn't choose.
     *
     * @returns {Promise<boolean>} - False if another card is shown by then.
     */
    private async _isShownCardSettled(): Promise<boolean> {
        const shownCount: number = this.shownCount;
        await this.actionQueue;
        return shownCount === this.shownCount;
    }

    private _assertCardStillShown(shownCount: number): void {
        if (shownCount !== this.shownCount) throw new Error("Another card is shown by now.");
    }

    /**
     * Performs an undoable action on the current card, shows the next card, and records the action.
     */
    private async _performAction(action: UndoableAction): Promise<void> {
        if (this.reviewSequencer === null || !this.reviewSequencer.hasCurrentCard) return;

        const sequencer: IFlashcardReviewSequencer = this.reviewSequencer;
        const card: Card = this._getCurrentCard();
        const deck: TopicPath | null = this._getCurrentDeckTopicPath();
        const isNew: boolean = card.isNew;
        const scheduleBefore: RepItemScheduleInfo | null = card.scheduleInfo;
        const msSinceCardShown: number = this._msSince(this.cardShownAt, "card shown");
        const msSinceAnswerShown: number | null =
            this.answerShownAt === null ? null : Date.now() - this.answerShownAt;

        // Predicted before the review changes the schedule
        const recallProbability: number | null =
            action.type === "card_reviewed" ? sequencer.currentCardRecallProbability() : null;

        const snapshot: ReviewUndoSnapshot = sequencer.createUndoSnapshot();
        // If this fails, the card stays on screen. It can be skipped, or answered again.
        await this._withFailureNotice("SAVE_FAILED", async () => {
            switch (action.type) {
                case "card_reviewed":
                    await sequencer.processReview(action.response);
                    break;
                case "card_skipped":
                    sequencer.skipCurrentCard();
                    break;
                case "card_suspended":
                    await sequencer.suspendCurrentCard();
                    break;
            }
        });
        // A new action makes the undone actions impossible to redo, like in any editor
        this._clearRedoStack();
        const upcoming: Card | undefined = this.upcomingCards.pop();
        if (upcoming !== undefined) {
            sequencer.focusCard(upcoming, snapshot.sessionTopicPath);
        }
        sequencer.completeUndoSnapshot(snapshot);

        const entry: ReviewUndoEntry = this._pushUndoEntry(snapshot, sequencer, action);
        // The review is saved at this point. If recording it fails, that error is still thrown, but the review moves on
        // to the next card, instead of keeping this card on screen while the next one is already the current card.
        try {
            switch (action.type) {
                case "card_reviewed":
                    entry.event = await this._recordCardEvent(card, deck, (ref) => ({
                        type: "card_reviewed" as const,
                        ...ref,
                        mode: reviewModeName(this.reviewMode),
                        response: reviewResponseName(action.response),
                        isNew,
                        scheduleBefore: serializeSchedule(scheduleBefore),
                        scheduleAfter: serializeSchedule(card.scheduleInfo),
                        recallProbability,
                        msSinceCardShown,
                        msSinceAnswerShown,
                    }));
                    break;
                case "card_skipped":
                    entry.event = await this._recordCardEvent(card, deck, (ref) => ({
                        type: "card_skipped" as const,
                        ...ref,
                        msSinceCardShown,
                    }));
                    break;
                case "card_suspended":
                    entry.event = await this._recordCardEvent(card, deck, (ref) => ({
                        type: "card_suspended" as const,
                        ...ref,
                        msSinceCardShown,
                    }));
                    new Notice(t("CARD_SUSPENDED"));
                    break;
            }
        } finally {
            await this._showNextCard();
        }
    }

    // MARK: Undo & redo

    get canUndo(): boolean {
        return this.undoStack.length > 0;
    }

    get canRedo(): boolean {
        return this.redoStack.length > 0;
    }

    /**
     * Undoes the latest review, reset, skip or suspension, and shows that card again.
     */
    public async _undoLastAction(): Promise<void> {
        await this._runSerialized(async () => {
            const entry: ReviewUndoEntry | undefined = this.undoStack[this.undoStack.length - 1];
            if (entry === undefined) {
                new Notice(t("NOTHING_TO_UNDO"));
                return;
            }
            const shownCard: Card | null =
                entry.sequencer === this.reviewSequencer ? entry.sequencer.currentCard : null;
            // If this fails, the entry stays the next one to undo, rather than continuing with an older action
            this._adoptCardIds(entry.sequencer);
            await this._withFailureNotice("UNDO_FAILED", () =>
                entry.sequencer.undo(entry.snapshot),
            );
            this.undoStack.pop();
            this.redoStack.push(entry);
            if (shownCard === null) this.upcomingCards = [];
            else this.upcomingCards.push(shownCard);
            new Notice(t("UNDO_DONE", { action: this._getActionName(entry.action) }));

            await this._showQueueOf(entry);
            if (entry.event !== null) {
                await this._recordEvent({
                    type: "action_undone",
                    undoneEventId: entry.event.id,
                    undoneEventType: entry.action.type,
                    cardId: entry.event.cardId,
                    notePath: entry.event.notePath,
                });
            }
        });
    }

    /**
     * Redoes the latest undone action (unless something else was done since).
     */
    public async _redoLastUndoneAction(): Promise<void> {
        await this._runSerialized(async () => {
            const entry: ReviewUndoEntry | undefined = this.redoStack[this.redoStack.length - 1];
            if (entry === undefined) {
                new Notice(t("NOTHING_TO_REDO"));
                return;
            }
            this._adoptCardIds(entry.sequencer);
            await this._withFailureNotice("REDO_FAILED", () =>
                entry.sequencer.redo(entry.snapshot),
            );
            this.redoStack.pop();
            this.undoStack.push(entry);
            this.upcomingCards.pop();
            new Notice(t("REDO_DONE", { action: this._getActionName(entry.action) }));

            await this._showQueueOf(entry);
            if (entry.event !== null) {
                await this._recordEvent({
                    type: "action_redone",
                    redoneEventId: entry.event.id,
                    cardId: entry.event.cardId,
                    notePath: entry.event.notePath,
                });
            }
        });
    }

    private _adoptCardIds(sequencer: IFlashcardReviewSequencer): void {
        if (this.reviewSequencer === null)
            throw new Error("Cannot undo or redo without a review queue");
        if (sequencer !== this.reviewSequencer) sequencer.adoptCardIds(this.reviewSequencer);
    }

    /**
     * Shows the current card of the queue the entry belongs to.
     */
    private async _showQueueOf(entry: ReviewUndoEntry): Promise<void> {
        this.reviewSequencer = entry.sequencer;
        this.reviewMode = entry.reviewMode;
        this.reviewQueueLoader.setReviewMode(entry.reviewMode);

        const isCardViewOpen: boolean =
            this.uiManager.uiState === UIState.CardFront ||
            this.uiManager.uiState === UIState.CardBack;
        const chosenDeck: Deck =
            entry.sequencer.originalDeckTree.getDeck(entry.chosenDeckTopicPath) ??
            entry.sequencer.originalDeckTree;
        if (isCardViewOpen || !entry.sequencer.hasCurrentCard) {
            if (entry.sequencer.hasCurrentCard) {
                this.sessionData = this._getNewSessionData(chosenDeck);
            }
            await this._showNextCard();
        } else {
            await this._reviewDeck(chosenDeck);
        }
        this._updateUndoAvailability();
    }

    /**
     * The actions are triggered from key presses and buttons, so without the notice an error would only show up in the
     * developer console.
     */
    private async _withFailureNotice<T>(
        message: "SAVE_FAILED" | "UNDO_FAILED" | "REDO_FAILED",
        action: () => Promise<T>,
    ): Promise<T> {
        try {
            return await action();
        } catch (error) {
            new Notice(
                t(message, {
                    error: error instanceof Error ? error.message : String(error),
                }),
            );
            throw error;
        }
    }

    private _getActionName(action: UndoableAction): string {
        switch (action.type) {
            case "card_reviewed":
                return t("UNDO_ACTION_REVIEW");
            case "card_skipped":
                return t("UNDO_ACTION_SKIP");
            case "card_suspended":
                return t("UNDO_ACTION_SUSPEND");
        }
    }

    private _pushUndoEntry(
        snapshot: ReviewUndoSnapshot,
        sequencer: IFlashcardReviewSequencer,
        action: UndoableAction,
    ): ReviewUndoEntry {
        if (this.sessionData === null)
            throw new Error("Cannot add an undo entry without a session");
        const entry: ReviewUndoEntry = {
            snapshot,
            sequencer,
            reviewMode: this.reviewMode,
            chosenDeckTopicPath: this.sessionData.deckData.chosenDeck.getTopicPath(),
            action,
            event: null,
        };
        this.undoStack.push(entry);
        if (this.undoStack.length > MAX_UNDO_ENTRIES) this.undoStack.shift();
        this._updateUndoAvailability();
        return entry;
    }

    private _clearRedoStack(): void {
        this.redoStack = [];
        this._updateUndoAvailability();
    }

    private _updateUndoAvailability(): void {
        this.cardContainer.setUndoAvailable(this.canUndo, this.canRedo);
        this.deckContainer.setUndoAvailable(this.canUndo);
    }

    private _undoKeydownHandler = (e: KeyboardEvent): void => {
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        // Matched on the typed character, so that it is the key labeled "Z" (or "Y") on every keyboard layout
        // (e.g. QWERTZ). Redo: Ctrl+Shift+Z / Cmd+Shift+Z, and Ctrl+Y as on Windows.
        const key: string = e.key.toLowerCase();
        let command: "undo" | "redo" | null = null;
        if (key === "z") command = e.shiftKey ? "redo" : "undo";
        else if (key === "y" && e.ctrlKey && !e.metaKey && !e.shiftKey) command = "redo";
        if (command === null) return;

        // With custom hotkeys, the "Undo" & "Redo" commands (and their hotkeys) are used instead
        if (this.plugin.dataManager.data.settings.useCustomHotkeys) return;
        if (!this.uiManager.getSRInFocusState()) return;
        const uiState: UIState = this.uiManager.uiState;
        if (
            uiState !== UIState.DeckList &&
            uiState !== UIState.CardFront &&
            uiState !== UIState.CardBack
        ) {
            return;
        }
        // Keep the native undo & redo of text inputs (e.g. cloze inputs)
        if (
            activeDocument.activeElement !== null &&
            (activeDocument.activeElement.nodeName === "TEXTAREA" ||
                activeDocument.activeElement.nodeName === "INPUT")
        ) {
            return;
        }

        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (command === "undo") void this._undoLastAction();
        else void this._redoLastUndoneAction();
    };

    /**
     * Runs actions that change the review queue or write to a note one after another, so that e.g. an undo pressed while a
     * review is still being saved applies to that review. An action must not wait for another call of this.
     */
    private _runSerialized(action: () => Promise<void>): Promise<void> {
        const result: Promise<void> = this.actionQueue.then(action);
        // The caller gets the error of a failed action. The queue itself continues with the next action.
        this.actionQueue = result.then(
            (): void => undefined,
            (): void => undefined,
        );
        return result;
    }

    // MARK: Usage history

    private async _recordEvent(payload: HistoryEventPayload): Promise<void> {
        await this.plugin.historyRecorder.record(payload, this.sessionId);
    }

    /**
     * Records an event about a card. The card gets an id first, if it doesn't have one yet. As this writes to the note, it
     * must only be called from within _runSerialized(). Otherwise, an answer saved at the same time could be lost.
     *
     * @returns The event, or null if recording the usage history is disabled.
     */
    private async _recordCardEvent<P extends HistoryEventPayload>(
        card: Card,
        deck: TopicPath | null,
        createPayload: (ref: CardRef) => P,
    ): Promise<(HistoryEventBase & P) | null> {
        const recorder = this.plugin.historyRecorder;
        if (!recorder.enabled) return null;
        const ref: CardRef = await recorder.cardRef(card, deck);
        return await recorder.record(createPayload(ref), this.sessionId);
    }

    private _recordCardEventInTurn<P extends HistoryEventPayload>(
        card: Card,
        deck: TopicPath | null,
        createPayload: (ref: CardRef) => P,
    ): Promise<void> {
        return this._runSerialized(async () => {
            await this._recordCardEvent(card, deck, createPayload);
        });
    }

    /**
     * Not awaited by the caller: the card can be answered already, and Obsidian ignores clicks on a button until its last
     * click has been handled.
     */
    private _recordCardShown(): void {
        const card: Card = this._getCurrentCard();
        const mode = reviewModeName(this.reviewMode);
        void this._recordCardEventInTurn(card, this._getCurrentDeckTopicPath(), (ref) => ({
            type: "card_shown",
            ...ref,
            mode,
            isNew: card.isNew,
            schedule: serializeSchedule(card.scheduleInfo),
        }));
    }

    private _markCardShown(): void {
        this.shownCount++;
        this.cardShownAt = Date.now();
        this.answerShownAt = null;
    }

    private _getCurrentCard(): Card {
        if (this.reviewSequencer === null) throw new Error("No review queue");
        const card: Card | null = this.reviewSequencer.currentCard;
        if (card === null) throw new Error("No current card");
        return card;
    }

    private _getCurrentDeckTopicPath(): TopicPath | null {
        if (this.reviewSequencer === null) throw new Error("No review queue");
        const deck: Deck | null = this.reviewSequencer.currentDeck;
        return deck === null ? null : deck.getTopicPath();
    }

    private _msSince(ts: number | null, what: string): number {
        if (ts === null) throw new Error(`Usage history: time of "${what}" is unknown`);
        return Date.now() - ts;
    }

    // MARK: Deck button handlers

    private async _startReviewOfDeck(deck: Deck) {
        if (this.reviewSequencer === null) return;
        await this._recordEvent({
            type: "deck_review_started",
            deck: formatDeckForHistory(deck.getTopicPath()),
        });
        this.reviewSequencer.setCurrentDeck(deck.getTopicPath());
        if (this.reviewSequencer.hasCurrentCard) {
            await this._reviewDeck(deck);
        } else {
            await this._showDecksList();
        }
    }

    private async _changeReviewMode(reviewMode: FlashcardReviewMode) {
        this.reviewQueueLoader.setReviewMode(reviewMode);
        this.reviewMode = reviewMode;
        await this._recordEvent({ type: "review_mode_changed", mode: reviewModeName(reviewMode) });
        this.reviewSequencer = await this.reviewQueueLoader.loadReviewQueue();
        this.deckContainer.closeList();
        await this._showDecksList();
    }

    // MARK: Utils

    private _determineButtonSchedule(reviewResponse: ReviewResponse): RepItemScheduleInfo | null {
        if (this.sessionData === null) return null;
        if (this.reviewSequencer === null) return null;
        return this.reviewSequencer.determineCardSchedule(
            reviewResponse,
            this.sessionData.cardData.currentCard,
        );
    }

    private _fireAndForget<A extends unknown[]>(
        handler: (...args: A) => Promise<unknown>,
    ): (...args: A) => void {
        return (...args: A) => {
            handler(...args).catch((reason) => console.error(reason));
        };
    }

    private _clearPendingResumeTimeout(): void {
        if (this.pendingResumeTimeout !== null) {
            window.clearTimeout(this.pendingResumeTimeout);
            this.pendingResumeTimeout = null;
        }
    }
}

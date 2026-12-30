import { Notice } from "obsidian";

import { TICKS_PER_DAY } from "src/data/constants";
import { DataStore } from "src/data/data-store/base/data-store";
import { Card } from "src/data/data-structures/card/card";
import { Question, QuestionText } from "src/data/data-structures/card/questions/question";
import { IQuestionPostponementList } from "src/data/data-structures/card/questions/question-postponement-list";
import {
    CardFrontBack,
    CardFrontBackUtil,
} from "src/data/data-structures/card/questions/question-type";
import { Deck } from "src/data/data-structures/deck/deck";
import {
    IDeckTreeIterator,
    IteratorPosition,
} from "src/data/data-structures/deck/deck-tree-iterator";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { SRSettings } from "src/data/settings";
import { Note } from "src/note/note";
import { ISRAlgorithm } from "src/scheduling/algorithms/base/isr-algorithm";
import { RepItemScheduleInfo } from "src/scheduling/algorithms/base/rep-item-schedule-info";
import { RepItemState, ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { DueDateHistogram } from "src/scheduling/due-date-histogram";
import { globalDateProvider } from "src/utils/dates";

export interface IFlashcardReviewSequencer {
    get hasCurrentCard(): boolean;
    get hasPendingCards(): boolean;
    get currentCard(): Card | null;
    get currentQuestion(): Question;
    get currentNote(): Note;
    get currentDeck(): Deck | null;
    get nextPendingDueUnix(): number | null;
    get originalDeckTree(): Deck;

    setDeckTree(originalDeckTree: Deck, remainingDeckTree: Deck): void;
    setCurrentDeck(topicPath: TopicPath): void;
    refreshCurrentDeck(): void;
    getDeckStats(topicPath: TopicPath): DeckStats;
    getSubDecksWithCardsInQueue(deck: Deck): Deck[];
    skipCurrentCard(): void;
    currentCardRecallProbability(): number | null;
    suspendCurrentCard(): Promise<void>;
    determineCardSchedule(response: ReviewResponse, card: Card): RepItemScheduleInfo;
    processReview(response: ReviewResponse): Promise<void>;
    updateCurrentQuestionTextAndCards(text: string): Promise<void>;
    deleteCurrentCardFromNote(): Promise<void>;

    createUndoSnapshot(): ReviewUndoSnapshot;
    completeUndoSnapshot(snapshot: ReviewUndoSnapshot): void;
    undo(snapshot: ReviewUndoSnapshot): Promise<void>;
    redo(snapshot: ReviewUndoSnapshot): Promise<void>;
    focusCard(card: Card, topicPath: TopicPath): boolean;
    adoptCardIds(later: IFlashcardReviewSequencer): void;
}

/**
 * Everything needed to undo an action on the current card (review, reset, skip, suspend).
 *
 * Created by createUndoSnapshot() right before the action, and completed by completeUndoSnapshot() right after it.
 */
export interface ReviewUndoSnapshot {
    readonly card: Card;
    readonly scheduleInfo: RepItemScheduleInfo | null;
    readonly isSuspended: boolean;
    // The sequencer's topic path (the deck chosen for review), and the deck the card was shown in
    readonly sessionTopicPath: TopicPath;
    readonly deckTopicPath: TopicPath | null;
    readonly queueBefore: QueueState;
    readonly postponedTextHashesBefore: string[];
    // Questions that the action added to the postponement list (burying siblings). Null until completed.
    postponedTextHashesAdded: string[] | null;
    after: {
        scheduleInfo: RepItemScheduleInfo | null;
        isSuspended: boolean;
        queue: QueueState;
    } | null;
}

interface DeckCards {
    readonly newItems: Card[];
    readonly dueItems: Card[];
}

/**
 * The complete state of the review queue, including which card is shown.
 */
export interface QueueState {
    readonly decks: Map<Deck, DeckCards>;
    readonly position: IteratorPosition;
    readonly pendingCards: PendingCard[];
    readonly topicPath: TopicPath;
    readonly histogram: Map<number, number>;
}

/**
 * The questions of the deck tree by note and text (without the schedule), in the order they have in the note.
 */
function groupQuestionsByText(deckTree: Deck): Map<string, Question[]> {
    const questions: Set<Question> = new Set(
        deckTree
            .getFlattenedRepItemArray(RepItemState.AnyItem, true)
            .map((card: Card) => card.question),
    );
    const result: Map<string, Question[]> = new Map();
    for (const question of [...questions].sort((a, b) => a.lineNo - b.lineNo)) {
        const key: string = `${question.questionText.textHash} ${question.note.filePath}`;
        result.set(key, [...(result.get(key) ?? []), question]);
    }
    return result;
}

function sameCards(a: Card[], b: Card[]): boolean {
    return a.length === b.length && a.every((card, i) => card === b[i]);
}

// Only advance the in-memory state when the note write succeeds. In particular,
// a failed undo or redo must still attempt the write on the next try.
async function saveCardState(
    card: Card,
    schedule: RepItemScheduleInfo | null,
    suspended: boolean,
): Promise<void> {
    const { scheduleInfo, isSuspended } = card;
    if (scheduleInfo === schedule && isSuspended === suspended) return;
    card.scheduleInfo = schedule;
    card.isSuspended = suspended;
    try {
        await DataStore.getInstance().writeSchedule(card.question);
    } catch (error) {
        card.scheduleInfo = scheduleInfo;
        card.isSuspended = isSuspended;
        throw error;
    }
}

/**
 * Restores the stored state of the card (schedule, suspended flag) and the postponement list to how they were before
 * the action of the snapshot.
 *
 * This only touches what is persisted, not the review queue, so it also works after the review queue was reloaded.
 */
export async function restoreUndoSnapshotPersistentState(
    snapshot: ReviewUndoSnapshot,
    questionPostponementList: IQuestionPostponementList,
): Promise<void> {
    if (snapshot.postponedTextHashesAdded === null) {
        throw new Error(
            "restoreUndoSnapshotPersistentState: the undo snapshot was never completed",
        );
    }
    // The list is emptied every day, so an entry can be gone already
    const postponed: string[] = questionPostponementList.getTextHashes();
    const toRemove: string[] = snapshot.postponedTextHashesAdded.filter((textHash) =>
        postponed.includes(textHash),
    );

    const card: Card = snapshot.card;
    await saveCardState(card, snapshot.scheduleInfo, snapshot.isSuspended);

    if (toRemove.length > 0) {
        for (const textHash of toRemove) {
            questionPostponementList.removeTextHash(textHash);
        }
        try {
            await questionPostponementList.write();
        } catch (error) {
            questionPostponementList.add(card.question);
            throw error;
        }
    }
}

/**
 * Represents statistics for a deck and its subdecks.
 *
 * @property {number} totalCount - Total number of cards in this deck and all subdecks.
 * @property {number} dueCount - Number of due cards in this deck and all subdecks.
 * @property {number} newCount - Number of new cards in this deck and all subdecks.
 * @property {number} cardsInQueueCount - Number of cards in the queue of this deck and all subdecks.
 * @property {number} dueCardsInQueueOfThisDeckCount - Number of due cards just in this deck.
 * @property {number} newCardsInQueueOfThisDeckCount - Number of new cards just in this deck.
 * @property {number} cardsInQueueOfThisDeckCount - Total number of cards in queue just in this deck.
 * @property {number} subDecksInQueueOfThisDeckCount - Number of subdecks in the queue just in this deck.
 * @property {number} decksInQueueOfThisDeckCount - Total number of decks in the queue including this deck and its subdecks.
 *
 * @constructor
 * @param {number} totalCount - Initializes the total count of cards.
 * @param {number} dueCount - Initializes the due count of cards.
 * @param {number} newCount - Initializes the new count of cards.
 * @param {number} cardsInQueueCount - Initializes the count of cards in the queue.
 * @param {number} dueCardsInQueueOfThisDeckCount - Initializes the count of due cards just in this deck.
 * @param {number} newCardsInQueueOfThisDeckCount - Initializes the count of new cards just in this deck.
 * @param {number} cardsInQueueOfThisDeckCount - Initializes the count of all cards in the queue just in this deck.
 * @param {number} subDecksInQueueOfThisDeckCount - Initializes the count of subdecks in the queue just in this deck.
 * @param {number} decksInQueueOfThisDeckCount - Initializes the count of all decks in the queue including this deck and its subdecks.
 */
export class DeckStats {
    totalCount: number;
    dueCount: number;
    newCount: number;
    cardsInQueueCount: number;
    dueCardsInQueueOfThisDeckCount: number;
    newCardsInQueueOfThisDeckCount: number;
    cardsInQueueOfThisDeckCount: number;
    subDecksInQueueOfThisDeckCount: number;
    decksInQueueOfThisDeckCount: number;

    constructor(
        totalCount: number,
        dueCount: number,
        newCount: number,
        cardsInQueueCount: number,
        dueCardsInQueueOfThisDeckCount: number,
        newCardsInQueueOfThisDeckCount: number,
        cardsInQueueOfThisDeckCount: number,
        subDecksInQueueOfThisDeckCount: number,
        decksInQueueOfThisDeckCount: number,
    ) {
        this.dueCount = dueCount;
        this.newCount = newCount;
        this.totalCount = totalCount;
        this.cardsInQueueCount = cardsInQueueCount;
        this.dueCardsInQueueOfThisDeckCount = dueCardsInQueueOfThisDeckCount;
        this.newCardsInQueueOfThisDeckCount = newCardsInQueueOfThisDeckCount;
        this.cardsInQueueOfThisDeckCount = cardsInQueueOfThisDeckCount;
        this.subDecksInQueueOfThisDeckCount = subDecksInQueueOfThisDeckCount;
        this.decksInQueueOfThisDeckCount = decksInQueueOfThisDeckCount;
    }
}

export enum FlashcardReviewMode {
    Cram,
    Review,
}

interface PendingCard {
    card: Card;
    dueUnix: number;
}

export class FlashcardReviewSequencer implements IFlashcardReviewSequencer {
    // We need the original deck tree so that we can still provide the total cards in each deck
    private _originalDeckTree: Deck;

    // This is set by the caller, and must have the same deck hierarchy as originalDeckTree.
    private remainingDeckTree: Deck;

    private reviewMode: FlashcardReviewMode;
    private cardSequencer: IDeckTreeIterator;
    private settings: SRSettings;
    private srsAlgorithm: ISRAlgorithm;
    private questionPostponementList: IQuestionPostponementList;
    private dueDateFlashcardHistogram: DueDateHistogram;
    private pendingCards: PendingCard[] = [];
    private currentTopicPath: TopicPath = TopicPath.emptyPath;
    private lastCapturedDecks: Map<Deck, DeckCards> = new Map();
    private deletedQuestions: Set<Question> = new Set();

    constructor(
        reviewMode: FlashcardReviewMode,
        cardSequencer: IDeckTreeIterator,
        settings: SRSettings,
        srsAlgorithm: ISRAlgorithm,
        questionPostponementList: IQuestionPostponementList,
        dueDateFlashcardHistogram: DueDateHistogram,
    ) {
        this.reviewMode = reviewMode;
        this.cardSequencer = cardSequencer;
        this.settings = settings;
        this.srsAlgorithm = srsAlgorithm;
        this.questionPostponementList = questionPostponementList;
        this.dueDateFlashcardHistogram = dueDateFlashcardHistogram;
    }

    get hasCurrentCard(): boolean {
        return (
            this.cardSequencer.currentRepItem !== null &&
            this.cardSequencer.currentRepItem !== undefined
        );
    }

    get hasPendingCards(): boolean {
        return this.pendingCards.length > 0;
    }

    get currentCard(): Card | null {
        if (this.cardSequencer.currentRepItem === null) return null;

        return this.cardSequencer.currentRepItem as Card;
    }

    get currentQuestion(): Question {
        return this.currentCard?.question;
    }

    get currentDeck(): Deck | null {
        return this.cardSequencer.currentDeck;
    }

    get nextPendingDueUnix(): number | null {
        return this.pendingCards.length > 0
            ? Math.min(...this.pendingCards.map((pendingCard) => pendingCard.dueUnix))
            : null;
    }

    get currentNote(): Note {
        return this.currentQuestion.note;
    }

    // originalDeckTree isn't modified by the review process
    // Only remainingDeckTree
    setDeckTree(originalDeckTree: Deck, remainingDeckTree: Deck): void {
        this.cardSequencer.setBaseDeck(remainingDeckTree);
        this._originalDeckTree = originalDeckTree;
        this.remainingDeckTree = remainingDeckTree;
        this.pendingCards = [];
        this.setCurrentDeck(TopicPath.emptyPath);
    }

    setCurrentDeck(topicPath: TopicPath): void {
        this.currentTopicPath = topicPath;
        this.wakeDuePendingCards();
        this.cardSequencer.setIteratorTopicPath(topicPath);
        this.cardSequencer.nextRepItem();
    }

    refreshCurrentDeck(): void {
        this.setCurrentDeck(this.currentTopicPath);
    }

    get originalDeckTree(): Deck {
        return this._originalDeckTree;
    }

    getDeckStats(topicPath: TopicPath): DeckStats {
        this.wakeDuePendingCards();
        const totalCount: number = this._originalDeckTree
            .getDeck(topicPath)
            .getDistinctRepItemCount(RepItemState.AnyItem, true);
        const remainingDeck: Deck = this.remainingDeckTree.getDeck(topicPath);
        const newCount: number = remainingDeck.getDistinctRepItemCount(RepItemState.NewItem, true);
        const dueCount: number = remainingDeck.getDistinctRepItemCount(RepItemState.DueItem, true);

        // Sry for the long variable names, but I needed all these distinct counts in the UI
        const newCardsInQueueOfThisDeckCount = remainingDeck.getDistinctRepItemCount(
            RepItemState.NewItem,
            false,
        );
        const dueCardsInQueueOfThisDeckCount = remainingDeck.getDistinctRepItemCount(
            RepItemState.DueItem,
            false,
        );
        const cardsInQueueOfThisDeckCount =
            newCardsInQueueOfThisDeckCount + dueCardsInQueueOfThisDeckCount;

        const subDecksInQueueOfThisDeckCount =
            this.getSubDecksWithCardsInQueue(remainingDeck).length;
        const decksInQueueOfThisDeckCount =
            cardsInQueueOfThisDeckCount > 0
                ? subDecksInQueueOfThisDeckCount + 1
                : subDecksInQueueOfThisDeckCount;

        return new DeckStats(
            totalCount,
            dueCount,
            newCount,
            dueCount + newCount,
            dueCardsInQueueOfThisDeckCount,
            newCardsInQueueOfThisDeckCount,
            cardsInQueueOfThisDeckCount,
            subDecksInQueueOfThisDeckCount,
            decksInQueueOfThisDeckCount,
        );
    }

    getSubDecksWithCardsInQueue(deck: Deck): Deck[] {
        this.wakeDuePendingCards();
        let subDecksWithCardsInQueue: Deck[] = [];

        deck.subdecks.forEach((subDeck) => {
            subDecksWithCardsInQueue = subDecksWithCardsInQueue.concat(
                this.getSubDecksWithCardsInQueue(subDeck),
            );

            const newCount: number = subDeck.getDistinctRepItemCount(RepItemState.NewItem, false);
            const dueCount: number = subDeck.getDistinctRepItemCount(RepItemState.DueItem, false);
            if (newCount + dueCount > 0) subDecksWithCardsInQueue.push(subDeck);
        });

        return subDecksWithCardsInQueue;
    }

    skipCurrentCard(): void {
        this.cardSequencer.deleteCurrentQuestionFromAllDecks();
    }

    /**
     * The probability that the current card is recalled now, as predicted by the scheduling algorithm.
     *
     * @returns {number | null} - null for new cards, and for schedules without a prediction (e.g. SM-2).
     */
    currentCardRecallProbability(): number | null {
        const card: Card | null = this.currentCard;
        if (card === null)
            throw new Error("currentCardRecallProbability: There is no current card");
        return card.scheduleInfo === null
            ? null
            : this.srsAlgorithm.cardRecallProbability(
                  this.srsAlgorithm.cardUpdateMemoryState(card.scheduleInfo, card.id),
              );
    }

    /**
     * Suspends the current card (and only that card, not its siblings), similar to Anki's "suspend card".
     *
     * The suspended flag is written to the card's scheduling comment, and the card is removed from all decks,
     * so that it isn't shown again (in review or cram mode) until it is unsuspended.
     */
    async suspendCurrentCard(): Promise<void> {
        const card: Card | null = this.currentCard;
        if (card === null) throw new Error("suspendCurrentCard: There is no current card");

        await saveCardState(card, card.scheduleInfo, true);

        // Remove from the remaining deck tree first. In cram mode the original and the remaining deck tree can be
        // the same object, and the iterator requires the card to still be present.
        this.cardSequencer.deleteCurrentRepItemFromAllDecks();
        this._originalDeckTree.deleteCardFromAllDecks(card, false);
    }

    private deleteCurrentCard(): void {
        this.cardSequencer.deleteCurrentRepItemFromAllDecks();
    }

    async processReview(response: ReviewResponse): Promise<void> {
        switch (this.reviewMode) {
            case FlashcardReviewMode.Review:
                await this.processReviewReviewMode(response);
                break;

            case FlashcardReviewMode.Cram:
                this.processReviewCramMode(response);
                break;
        }
    }

    async processReviewReviewMode(response: ReviewResponse): Promise<void> {
        let shortTermRequeue: "none" | "immediate" | "pending" = "none";
        if (response !== ReviewResponse.Reset || this.currentCard.hasSchedule) {
            const oldSchedule = this.currentCard.scheduleInfo;

            // We need to update the schedule if:
            //  (1) the user reviewed with easy/good/hard (either a new or due card),
            //  (2) or reset a due card
            // Nothing to do if a user resets a new card
            const schedule = this.determineCardSchedule(response, this.currentCard);
            shortTermRequeue = this.getShortTermRequeueMode(schedule);
            await saveCardState(this.currentCard, schedule, this.currentCard.isSuspended);

            if (oldSchedule) {
                const now: number = globalDateProvider.now.valueOf();
                const nDays: number = Math.ceil((oldSchedule.dueDateAsUnix - now) / TICKS_PER_DAY);

                this.dueDateFlashcardHistogram.decrement(nDays);
            }
            // The histogram counts whole days, while FSRS-7 intervals are fractional days
            this.dueDateFlashcardHistogram.increment(
                Math.round(this.currentCard.scheduleInfo.interval),
            );
        } else if (response === ReviewResponse.Reset) {
            shortTermRequeue = "immediate";
        }

        if (shortTermRequeue === "pending") {
            await this.handlePendingRequeue();
        } else if (shortTermRequeue === "immediate" || response === ReviewResponse.Reset) {
            if (this.settings.burySiblingCards) {
                await this.burySiblingCards();
                this.deleteSiblingCardsFromAllDecks();
            }
            this.cardSequencer.moveCurrentRepItemToEndOfList();
            this.cardSequencer.nextRepItem();
        } else {
            if (this.settings.burySiblingCards) {
                await this.burySiblingCards();
                this.cardSequencer.deleteCurrentQuestionFromAllDecks();
            } else {
                this.deleteCurrentCard();
            }
        }
    }

    private async burySiblingCards(): Promise<void> {
        // We check if there are any sibling cards still in the deck,
        // We do this because otherwise we would be adding every reviewed card to the postponement list, even for a
        // question with a single card. That isn't consistent with the 1.10.1 behavior
        const remaining = this.currentDeck.getQuestionRepItemCount(this.currentQuestion);
        if (remaining > 1) {
            this.questionPostponementList.add(this.currentQuestion);
            await this.questionPostponementList.write();
        }
    }

    private deleteSiblingCardsFromAllDecks(): void {
        for (const siblingCard of this.currentQuestion.cards) {
            if (Object.is(siblingCard, this.currentCard)) {
                continue;
            }

            this.remainingDeckTree.deleteCardFromAllDecks(siblingCard, false);
        }
    }

    private async handlePendingRequeue(): Promise<void> {
        const pendingCard = this.currentCard;
        const dueUnix = pendingCard.scheduleInfo?.dueDateAsUnix;

        if (this.settings.burySiblingCards) {
            await this.burySiblingCards();
            this.cardSequencer.deleteCurrentQuestionFromAllDecks();
        } else {
            this.cardSequencer.deleteCurrentRepItemFromAllDecks();
        }

        this.pendingCards.push({ card: pendingCard, dueUnix });
    }

    processReviewCramMode(response: ReviewResponse): void {
        if (response === ReviewResponse.Easy) this.deleteCurrentCard();
        else {
            this.cardSequencer.moveCurrentRepItemToEndOfList();
            this.cardSequencer.nextRepItem();
        }
    }

    private getShortTermRequeueMode(
        scheduleInfo: RepItemScheduleInfo | null,
    ): "none" | "immediate" | "pending" {
        if (!scheduleInfo || scheduleInfo.interval >= 1) {
            return "none";
        }

        return scheduleInfo.isDue() ? "immediate" : "pending";
    }

    private wakeDuePendingCards(): void {
        if (this.pendingCards.length === 0) {
            return;
        }

        const nowUnix = globalDateProvider.now.valueOf();
        const remainingPendingCards: PendingCard[] = [];
        for (const pendingCard of this.pendingCards) {
            if (pendingCard.dueUnix <= nowUnix) {
                this.remainingDeckTree.appendRepItem(
                    pendingCard.card.question.topicPathList,
                    pendingCard.card,
                );
            } else {
                remainingPendingCards.push(pendingCard);
            }
        }

        this.pendingCards = remainingPendingCards;
    }

    determineCardSchedule(response: ReviewResponse, card: Card): RepItemScheduleInfo {
        let result: RepItemScheduleInfo;

        if (response === ReviewResponse.Reset) {
            // Resetting the card schedule
            result = this.srsAlgorithm.cardGetResetSchedule();
        } else {
            // scheduled card
            if (card.hasSchedule) {
                result = this.srsAlgorithm.cardCalcUpdatedSchedule(
                    response,
                    this.srsAlgorithm.cardUpdateMemoryState(card.scheduleInfo, card.id),
                    this.dueDateFlashcardHistogram,
                );
            } else {
                const currentNote: Note = card.question.note;
                result = this.srsAlgorithm.cardGetNewSchedule(
                    response,
                    currentNote.filePath,
                    this.dueDateFlashcardHistogram,
                );
            }
        }
        return result;
    }

    async updateCurrentQuestionTextAndCards(text: string): Promise<void> {
        const question = this.currentQuestion;
        const q: QuestionText = question.questionText;

        // Update front/back properties of all cards which question is linked to
        const cardFrontBackList: CardFrontBack[] = CardFrontBackUtil.expand(
            question.questionType,
            text,
            this.settings,
        );

        const previousText: string = q.actualQuestion;
        q.actualQuestion = text;
        try {
            await question.writeQuestion(this.settings);
        } catch (error) {
            q.actualQuestion = previousText;
            throw error;
        }

        if (cardFrontBackList.length !== question.cards.length) {
            console.warn("SR: Cards count does not match question text. Skipping redraw.");
            new Notice("Cards count does not match cards from question text. Skipping redraw.");
            return;
        }
        question.cards.forEach((card, i) => {
            const { front, back } = cardFrontBackList[i];
            card.front = front;
            card.back = back;
        });
    }

    createUndoSnapshot(): ReviewUndoSnapshot {
        const card: Card | null = this.currentCard;
        if (card === null) throw new Error("createUndoSnapshot: There is no current card");

        return {
            card,
            scheduleInfo: card.scheduleInfo,
            isSuspended: card.isSuspended,
            sessionTopicPath: this.currentTopicPath,
            deckTopicPath: this.currentDeck === null ? null : this.currentDeck.getTopicPath(),
            queueBefore: this.captureQueue(),
            postponedTextHashesBefore: this.questionPostponementList.getTextHashes(),
            postponedTextHashesAdded: null,
            after: null,
        };
    }

    completeUndoSnapshot(snapshot: ReviewUndoSnapshot): void {
        if (snapshot.postponedTextHashesAdded !== null) {
            throw new Error("completeUndoSnapshot: The undo snapshot was already completed");
        }
        snapshot.postponedTextHashesAdded = this.questionPostponementList
            .getTextHashes()
            .filter((textHash) => !snapshot.postponedTextHashesBefore.includes(textHash));
        snapshot.after = {
            scheduleInfo: snapshot.card.scheduleInfo,
            isSuspended: snapshot.card.isSuspended,
            queue: this.captureQueue(),
        };
    }

    private captureQueue(): QueueState {
        const decks: Map<Deck, DeckCards> = new Map();
        for (const tree of [this.remainingDeckTree, this._originalDeckTree]) {
            for (const deck of tree.toDeckArray()) {
                // An action changes one or two decks, all others share their lists with the previous capture
                const last: DeckCards | undefined = this.lastCapturedDecks.get(deck);
                const isUnchanged: boolean =
                    last !== undefined &&
                    sameCards(last.newItems, deck.newRepItems) &&
                    sameCards(last.dueItems, deck.dueRepItems);
                decks.set(
                    deck,
                    isUnchanged
                        ? last
                        : { newItems: [...deck.newRepItems], dueItems: [...deck.dueRepItems] },
                );
            }
        }
        this.lastCapturedDecks = decks;
        return {
            decks,
            position: this.cardSequencer.getPosition(),
            pendingCards: [...this.pendingCards],
            topicPath: this.currentTopicPath,
            histogram: new Map(this.dueDateFlashcardHistogram.dueDatesMap),
        };
    }

    private restoreQueue(state: QueueState): void {
        for (const [deck, cards] of state.decks) {
            const isLeft = (card: Card): boolean => !this.deletedQuestions.has(card.question);
            deck.newRepItems = cards.newItems.filter(isLeft);
            deck.dueRepItems = cards.dueItems.filter(isLeft);
        }
        this.pendingCards = [...state.pendingCards];
        this.currentTopicPath = state.topicPath;
        this.dueDateFlashcardHistogram.dueDatesMap = new Map(state.histogram);
        this.cardSequencer.setPosition(state.position);
    }

    /**
     * Undoes the action of the snapshot, which must have been taken by this sequencer: restores the card's stored
     * state and puts it (and any siblings the action buried) back into the queue. The card becomes the current card.
     */
    async undo(snapshot: ReviewUndoSnapshot): Promise<void> {
        await restoreUndoSnapshotPersistentState(snapshot, this.questionPostponementList);
        this.restoreQueue(snapshot.queueBefore);
    }

    /**
     * Re-applies an undone action: the same schedule as back then, followed by the same card as back then.
     */
    async redo(snapshot: ReviewUndoSnapshot): Promise<void> {
        const { card, after } = snapshot;
        if (after === null) throw new Error("redo: the undo snapshot was never completed");

        await saveCardState(card, after.scheduleInfo, after.isSuspended);
        if (snapshot.postponedTextHashesAdded.length > 0) {
            this.questionPostponementList.add(card.question);
            try {
                await this.questionPostponementList.write();
            } catch (error) {
                this.questionPostponementList.removeTextHash(card.question.questionText.textHash);
                throw error;
            }
        }
        this.restoreQueue(after.queue);
    }

    /**
     * Makes the given card the current card.
     *
     * @param {Card} card - The card.
     * @param {TopicPath} topicPath - The deck to review. If the card isn't within it, the whole deck tree is used.
     * @returns {boolean} - False if the card isn't waiting for review in this review queue.
     */
    focusCard(card: Card, topicPath: TopicPath): boolean {
        const isIn = (deck: Deck | null): boolean =>
            deck !== null &&
            deck.getFlattenedRepItemArray(RepItemState.AnyItem, true).includes(card);

        let iteratorTopicPath: TopicPath = topicPath;
        if (!isIn(this.remainingDeckTree.getDeck(topicPath))) {
            iteratorTopicPath = TopicPath.emptyPath;
            if (!isIn(this.remainingDeckTree)) return false;
        }

        this.currentTopicPath = iteratorTopicPath;
        this.cardSequencer.setCurrentRepItem(card, iteratorTopicPath, null);
        return true;
    }

    /**
     * Takes over the card ids that a later review queue wrote to the notes, before this queue is used again.
     *
     * Every review queue has its own Card and Question objects. Without this, writing a question of this queue would
     * drop the ids its cards got since then, or even add a second scheduling comment.
     */
    adoptCardIds(later: IFlashcardReviewSequencer): void {
        const laterQuestions: Map<string, Question[]> = groupQuestionsByText(
            later.originalDeckTree,
        );
        for (const [key, questions] of groupQuestionsByText(this._originalDeckTree)) {
            const matches: Question[] = laterQuestions.get(key) ?? [];
            // Questions that were edited, added or deleted since then don't match. Writing them fails with an error.
            if (matches.length !== questions.length) continue;
            questions.forEach((question, i) => {
                const match = matches[i];
                // A reload can also pick up edits made outside this review. Keep the old
                // original in that case, so the note writer rejects the stale snapshot.
                if (
                    question.questionText.obsidianBlockId !== match.questionText.obsidianBlockId ||
                    question.questionText.formatTopicAndQuestion() !==
                        match.questionText.formatTopicAndQuestion() ||
                    question.cards.length !== match.cards.length ||
                    !question.cards.every((card, j) => {
                        const other = match.cards[j];
                        return (
                            (card.id === null || card.id === other.id) &&
                            card.isSuspended === other.isSuspended &&
                            card.scheduleInfo?.formatScheduleAsSRHtmlComment() ===
                                other.scheduleInfo?.formatScheduleAsSRHtmlComment()
                        );
                    })
                )
                    return;
                if (!question.cards.some((card, j) => card.id !== match.cards[j].id)) return;
                question.questionText.original = match.questionText.original;
                question.cards.forEach((card, j) => (card.id = match.cards[j].id));
            });
        }
    }

    async deleteCurrentCardFromNote(): Promise<void> {
        const question = this.currentQuestion;
        await DataStore.getInstance().delete(question);
        this.deletedQuestions.add(question);
        this._originalDeckTree.deleteQuestionFromAllDecks(question, false);
        this.cardSequencer.deleteCurrentQuestionFromAllDecks();
    }
}

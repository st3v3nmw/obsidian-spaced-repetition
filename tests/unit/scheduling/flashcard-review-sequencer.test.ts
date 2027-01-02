import moment from "moment";
import { State } from "ts-fsrs";

import { QuestionPostponementList } from "src/data/data-structures/card/questions/question-postponement-list";
import { Deck, DeckTreeFilter } from "src/data/data-structures/deck/deck";
import {
    DeckOrder,
    DeckTreeIterator,
    IDeckTreeIterator,
    IIteratorOrder,
    RepItemOrder,
} from "src/data/data-structures/deck/deck-tree-iterator";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";
import { RepItemState, ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { SRAlgorithm } from "src/scheduling/algorithms/base/sr-algorithm";
import { RepItemScheduleInfoFsrs } from "src/scheduling/algorithms/fsrs/rep-item-schedule-info-fsrs";
import { CardDueDateHistogram } from "src/scheduling/due-date-histogram";
import {
    DeckStats,
    FlashcardReviewMode,
    FlashcardReviewSequencer,
    IFlashcardReviewSequencer,
} from "src/scheduling/flashcard-review-sequencer";
import {
    setupStaticDateProvider20230906,
    setupStaticDateProviderOriginDatePlusDays,
} from "src/utils/dates";
import { setupNextRandomNumber, setupStaticRandomNumberProvider } from "src/utils/numbers";

import { UnitTestSRFile } from "../helpers/unit-test-file";
import { unitTestSetupStandardDataStoreAlgorithm } from "../helpers/unit-test-setup";
import { SampleItemDecks } from "../sample-items";

const orderDueFirstSequential: IIteratorOrder = {
    repItemOrder: RepItemOrder.DueFirstSequential,
    deckOrder: DeckOrder.PrevDeckComplete_Sequential,
};

const orderNewFirstSequential: IIteratorOrder = {
    repItemOrder: RepItemOrder.NewFirstSequential,
    deckOrder: DeckOrder.PrevDeckComplete_Sequential,
};

const clozeQuestion1: string = "This single ==question== turns into ==3 separate== ==cards==";
const clozeQuestion1Card1: RegExp = /This single.+\.\.\..+turns into 3 separate cards/;
const clozeQuestion1Card2: RegExp = /This single question turns into.+\.\.\..+cards/;
const clozeQuestion1Card3: RegExp = /This single question turns into 3 separate.+\.\.\./;

function createPendingSchedule(dueDate: string): RepItemScheduleInfoFsrs {
    return new RepItemScheduleInfoFsrs(
        moment(dueDate),
        0,
        5.5,
        0.4,
        State.Learning,
        1,
        0,
        1,
        moment("2023-09-06T00:00:00.000Z"),
    );
}

class TestContext {
    settings: SRSettings;
    reviewMode: FlashcardReviewMode;
    iteratorOrder: IIteratorOrder;
    cardSequencer: IDeckTreeIterator;
    reviewSequencer: IFlashcardReviewSequencer;
    questionPostponementList: QuestionPostponementList;
    dueDateFlashcardHistogram: CardDueDateHistogram;
    file: UnitTestSRFile;
    originalText: string;
    fakeFilePath: string;

    constructor(init?: Partial<TestContext>) {
        Object.assign(this, init);
    }

    async resetContext(text: string, daysAfterOrigin: number): Promise<void> {
        this.originalText = text;
        this.file.content = text;
        const cardSequencer: IDeckTreeIterator = new DeckTreeIterator(this.iteratorOrder, null);
        new FlashcardReviewSequencer(
            this.reviewMode,
            cardSequencer,
            this.settings,
            SRAlgorithm.getInstance(),
            this.questionPostponementList,
            this.dueDateFlashcardHistogram,
        );
        setupStaticDateProviderOriginDatePlusDays(daysAfterOrigin);

        await this.setSequencerDeckTreeFromOriginalText();
    }

    // Within the actual application, clearing the postponement list is done in main.ts, and therefore not
    // unit testable. Within the unit tests, this is used instead.
    clearQuestionPostponementList(): void {
        this.questionPostponementList.clear();
    }

    async setSequencerDeckTreeFromOriginalText(): Promise<Deck> {
        const deckTree: Deck = await SampleItemDecks.createDeckFromFile(
            this.file,
            new TopicPath(["Root"]),
        );
        const remainingDeckTree = DeckTreeFilter.filterForRemainingRepItems(
            this.questionPostponementList,
            deckTree,
            this.reviewMode,
        );
        this.reviewSequencer.setDeckTree(deckTree, remainingDeckTree);
        return deckTree;
    }

    getDeckStats(topicTag: string): DeckStats {
        return this.reviewSequencer.getDeckStats(TopicPath.getTopicPathFromTag(topicTag));
    }

    static Create(
        iteratorOrder: IIteratorOrder,
        reviewMode: FlashcardReviewMode,
        settings: SRSettings,
        text: string,
        fakeFilePath?: string,
    ): TestContext {
        const settingsClone: SRSettings = { ...settings };
        const cardSequencer: IDeckTreeIterator = new DeckTreeIterator(iteratorOrder, null);
        unitTestSetupStandardDataStoreAlgorithm(settingsClone);
        const cardPostponementList: QuestionPostponementList = new QuestionPostponementList(
            null,
            settingsClone,
            [],
        );
        const dueDateFlashcardHistogram: CardDueDateHistogram = new CardDueDateHistogram();
        const reviewSequencer: FlashcardReviewSequencer = new FlashcardReviewSequencer(
            reviewMode,
            cardSequencer,
            settingsClone,
            SRAlgorithm.getInstance(),
            cardPostponementList,
            dueDateFlashcardHistogram,
        );
        const file: UnitTestSRFile = new UnitTestSRFile(text, fakeFilePath);

        const result: TestContext = new TestContext({
            settings: settingsClone,
            reviewMode,
            iteratorOrder,
            cardSequencer,
            reviewSequencer,
            questionPostponementList: cardPostponementList,
            file,
            originalText: text,
            fakeFilePath,
        });
        return result;
    }
}

interface Info1 {
    cardQ2PreReviewText: string;
    cardQ2PostReviewEase: number;
    cardQ2PostReviewInterval: number;
    cardQ2PostReviewDueDate: string;
    cardQ2PostReviewText: string;
}

async function checkReviewResponseReviewMode(
    reviewResponse: ReviewResponse,
    info: Info1,
): Promise<void> {
    const text: string = `
#flashcards Q1::A1
#flashcards Q2::A2 <!--SR:!2023-09-02,4,270-->
#flashcards Q3::A3`;

    const fakeFilePath: string = moment().millisecond().toString();
    const c: TestContext = TestContext.Create(
        orderDueFirstSequential,
        FlashcardReviewMode.Review,
        DEFAULT_SETTINGS,
        text,
        fakeFilePath,
    );
    await c.setSequencerDeckTreeFromOriginalText();

    // State before calling processReview
    const card = c.reviewSequencer.currentCard;
    expect(card.front).toEqual("Q2");
    expect(card.scheduleInfo).toMatchObject({
        latestEase: 270,
        interval: 4,
    });

    // State after calling processReview - next card
    await c.reviewSequencer.processReview(reviewResponse);
    expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

    // Schedule for the reviewed card has been updated
    expect(card.scheduleInfo.latestEase).toEqual(info.cardQ2PostReviewEase);
    expect(card.scheduleInfo.interval).toEqual(info.cardQ2PostReviewInterval);
    expect(card.scheduleInfo.dueDate.unix()).toEqual(moment(info.cardQ2PostReviewDueDate).unix());

    // Note text has been updated
    const expectedText: string = c.originalText.replace(
        info.cardQ2PreReviewText,
        info.cardQ2PostReviewText,
    );
    expect(await c.file.read()).toEqual(expectedText);
}

async function checkReviewResponseCramMode(reviewResponse: ReviewResponse): Promise<TestContext> {
    const text: string = `
#flashcards Q1::A1 <!--SR:!2023-09-02,4,270-->
#flashcards Q2::A2 <!--SR:!2023-09-02,3,270-->
#flashcards Q3::A3 <!--SR:!2023-09-02,5,270-->
#flashcards Q4::A4 <!--SR:!2023-09-02,5,270-->`;

    const str: string = moment().millisecond().toString();
    const c: TestContext = TestContext.Create(
        orderDueFirstSequential,
        FlashcardReviewMode.Cram,
        DEFAULT_SETTINGS,
        text,
        str,
    );
    await c.setSequencerDeckTreeFromOriginalText();

    // State before calling processReview
    const card = c.reviewSequencer.currentCard;
    expect(card.front).toEqual("Q1");
    const expectInfo = {
        latestEase: 270,
        interval: 4,
    };
    expect(card.scheduleInfo).toMatchObject(expectInfo);

    // State after calling processReview - next card
    await c.reviewSequencer.processReview(reviewResponse);
    expect(c.reviewSequencer.currentCard.front).toEqual("Q2");

    // No change to schedule for reviewed card in cram mode
    expect(card.scheduleInfo).toMatchObject(expectInfo);
    expect(card.scheduleInfo.dueDate.unix()).toEqual(moment("2023-09-02").unix());

    // Note text remains the same
    const expectedText: string = c.originalText;
    expect(await c.file.read()).toEqual(expectedText);

    return c;
}

async function setupSample1(
    reviewMode: FlashcardReviewMode,
    settings: SRSettings,
): Promise<TestContext> {
    const text: string = `
#flashcards Q1::A1

#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->

#flashcards Q3::A3
#flashcards/science Q4::A4 <!--SR:!2023-09-02,4,270-->
#flashcards/science/physics Q5::A5 <!--SR:!2023-09-02,4,270-->
#flashcards/math Q6::A6`;

    const c: TestContext = TestContext.Create(orderDueFirstSequential, reviewMode, settings, text);
    await c.setSequencerDeckTreeFromOriginalText();
    return c;
}

async function checkEmptyPostponementList(
    burySiblingCards: boolean,
    flashcardReviewMode: FlashcardReviewMode,
): Promise<void> {
    const settings: SRSettings = { ...DEFAULT_SETTINGS };
    settings.burySiblingCards = burySiblingCards;

    const c: TestContext = await setupSample1(flashcardReviewMode, settings);
    expect(c.questionPostponementList.list.length).toEqual(0);
    expect(c.reviewSequencer.currentCard.front).toEqual("Q2");

    // Skip over these 2 questions
    skipThenCheckCardFront(c.reviewSequencer, "Q1");
    skipThenCheckCardFront(c.reviewSequencer, "Q3");

    expect(c.questionPostponementList.list.length).toEqual(0);
}

function skipThenCheckCardFront(sequencer: IFlashcardReviewSequencer, expectedFront: string): void {
    sequencer.skipCurrentCard();
    expect(sequencer.currentCard.front).toEqual(expectedFront);
}

//////////////////////////////////////////////////////////////////////

// Do this before each test, as some tests change the "current" date
beforeEach(() => {
    setupStaticDateProvider20230906();
});

describe("setDeckTree", () => {
    test("Empty deck", async () => {
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            "",
        );
        await c.setSequencerDeckTreeFromOriginalText();
        c.reviewSequencer.setDeckTree(Deck.emptyDeck, Deck.emptyDeck);
        expect(c.reviewSequencer.currentDeck).toEqual(null);
        expect(c.reviewSequencer.currentCard).toEqual(null);
        expect(c.reviewSequencer.hasCurrentCard).toEqual(false);

        const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
        const internalSequencer = reviewSequencer as unknown as {
            cardSequencer: { currentCard?: unknown };
        };
        Object.defineProperty(internalSequencer.cardSequencer, "currentCard", {
            value: undefined,
        });
        expect(reviewSequencer.hasCurrentCard).toEqual(false);
        expect(reviewSequencer.currentQuestion).toBeUndefined();
    });

    // After setDeckTree, the first card in the deck is the current card
    test("Single level deck with some new cards", async () => {
        const text: string = `#flashcards
Q1::A1
Q2::A2
Q3::A3`;
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        const deck: Deck = await c.setSequencerDeckTreeFromOriginalText();
        const flashcardDeck: Deck | null = deck.getDeckByTopicTag("#flashcards");
        expect(flashcardDeck.newRepItems.length).toEqual(3);

        expect(c.reviewSequencer.currentDeck.newRepItems.length).toEqual(3);
        const expected = {
            front: "Q1",
            back: "A1",
        };
        expect(c.reviewSequencer.currentCard).toMatchObject(expected);
    });
});

describe("skipCurrentCard", () => {
    test("Simple test", async () => {
        const c: TestContext = await setupSample1(FlashcardReviewMode.Review, DEFAULT_SETTINGS);
        expect(c.reviewSequencer.currentCard.front).toEqual("Q2");

        // No more due cards after current card, so we expect the first new card for topic #flashcards
        skipThenCheckCardFront(c.reviewSequencer, "Q1");
        skipThenCheckCardFront(c.reviewSequencer, "Q3");
    });

    test("Skip repeatedly until no more", async () => {
        const c: TestContext = await setupSample1(FlashcardReviewMode.Review, DEFAULT_SETTINGS);
        expect(c.reviewSequencer.currentCard.front).toEqual("Q2");

        // No more due cards after current card, so we expect the first new card for topic #flashcards
        skipThenCheckCardFront(c.reviewSequencer, "Q1");
        skipThenCheckCardFront(c.reviewSequencer, "Q3");

        skipThenCheckCardFront(c.reviewSequencer, "Q4");
        skipThenCheckCardFront(c.reviewSequencer, "Q5");
        skipThenCheckCardFront(c.reviewSequencer, "Q6");

        skipAndCheckNoRemainingCards(c);
    });

    test("Skipping a card skips all sibling cards", async () => {
        const text: string = `
#flashcards Q1::A1
<!--SR:!2023-09-02,4,270-->

#flashcards Q2:::A2
<!--SR:!2023-09-02,4,270!2023-09-02,5,270-->

#flashcards Q3::A3
<!--SR:!2023-09-02,4,270-->

#flashcards This single ==question== turns into ==3 separate== ==cards==
<!--SR:!2023-09-02,4,270!2023-09-02,5,270!2023-09-02,6,270-->
`;

        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        await c.setSequencerDeckTreeFromOriginalText();
        expect(c.reviewSequencer.currentQuestion.cards.length).toEqual(1);
        expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

        skipThenCheckCardFront(c.reviewSequencer, "Q2");
        expect(c.reviewSequencer.currentQuestion.cards.length).toEqual(2);

        // Skipping Q2 skips over both Q2::A2 and A2::Q2, goes straight to Q3
        skipThenCheckCardFront(c.reviewSequencer, "Q3");
        expect(c.reviewSequencer.currentQuestion.cards.length).toEqual(1);

        // Skip over Q3
        c.reviewSequencer.skipCurrentCard();
        expect(c.reviewSequencer.currentQuestion.cards[0].front).toMatch(/This single/);
        expect(c.reviewSequencer.currentQuestion.cards.length).toEqual(3);

        // Skip over the cloze, skips all 3 cards, no cards left
        c.reviewSequencer.skipCurrentCard();
        expect(c.reviewSequencer.hasCurrentCard).toEqual(false);
    });

    describe("Checking postponement list (skipped cards)", () => {
        describe("FlashcardReviewMode.Review", () => {
            test("burySiblingCards=false - skipped question not added to postponement list", async () => {
                await checkEmptyPostponementList(false, FlashcardReviewMode.Review);
            });

            // https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/760
            test("burySiblingCards=true - skipped question not added to postponement list", async () => {
                await checkEmptyPostponementList(true, FlashcardReviewMode.Review);
            });
        });

        describe("FlashcardReviewMode.Cram", () => {
            test("Cram mode - skipped question not added to postponement list", async () => {
                await checkEmptyPostponementList(false, FlashcardReviewMode.Cram);
            });
        });
    });
});

describe("suspendCurrentCard", () => {
    test("Suspending a due card writes the flag and moves on to the next card", async () => {
        const c: TestContext = await setupSample1(FlashcardReviewMode.Review, DEFAULT_SETTINGS);
        expect(c.reviewSequencer.currentCard.front).toEqual("Q2");
        expect(c.getDeckStats("#flashcards").totalCount).toEqual(6);

        await c.reviewSequencer.suspendCurrentCard();

        expect(c.reviewSequencer.currentCard.front).toEqual("Q1");
        expect(c.getDeckStats("#flashcards").totalCount).toEqual(5);
        // Only the first occurrence is Q2's comment; Q4 & Q5 have identical comments further down
        expect(await c.file.read()).toEqual(
            c.originalText.replace(
                "<!--SR:!2023-09-02,4,270-->",
                "<!--SR:!2023-09-02,4,270,suspended-->",
            ),
        );

        // After reloading the note, the suspended card is no longer part of any deck
        await c.setSequencerDeckTreeFromOriginalText();
        expect(c.getDeckStats("#flashcards").totalCount).toEqual(5);
        const remainingFronts: string[] = [];
        while (c.reviewSequencer.hasCurrentCard) {
            remainingFronts.push(c.reviewSequencer.currentCard.front);
            c.reviewSequencer.skipCurrentCard();
        }
        expect(remainingFronts.sort()).toEqual(["Q1", "Q3", "Q4", "Q5", "Q6"]);
    });

    test("Suspending a new card adds a scheduling comment with the flag", async () => {
        const text: string = `#flashcards Q1::A1
#flashcards Q2::A2`;
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        await c.setSequencerDeckTreeFromOriginalText();
        expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

        await c.reviewSequencer.suspendCurrentCard();

        expect(c.reviewSequencer.currentCard.front).toEqual("Q2");
        expect(await c.file.read()).toEqual(`#flashcards Q1::A1
<!--SR:!2000-01-01,1,250,suspended-->
#flashcards Q2::A2`);
    });

    test("Suspending a card does not suspend its siblings", async () => {
        const text: string = `#flashcards ${clozeQuestion1}
<!--SR:!2023-09-02,4,270!2023-09-02,5,270!2023-09-02,6,270-->`;
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        await c.setSequencerDeckTreeFromOriginalText();
        expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);

        await c.reviewSequencer.suspendCurrentCard();

        expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card2);
        expect(c.reviewSequencer.currentQuestion.cards.map((card) => card.isSuspended)).toEqual([
            true,
            false,
            false,
        ]);
        expect(await c.file.read()).toEqual(`#flashcards ${clozeQuestion1}
<!--SR:!2023-09-02,4,270,suspended!2023-09-02,5,270!2023-09-02,6,270-->`);
    });

    test("Cram mode, with the same deck tree as original and remaining tree", async () => {
        const text: string = `#flashcards Q1::A1
<!--SR:!2023-09-02,4,270-->
#flashcards Q2::A2
<!--SR:!2023-09-02,3,270-->`;
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Cram,
            DEFAULT_SETTINGS,
            text,
        );
        // This is how a full vault cram session is set up (see ReviewQueueLoader.loadReviewQueue)
        const deckTree: Deck = await SampleItemDecks.createDeckFromFile(
            c.file,
            new TopicPath(["Root"]),
        );
        c.reviewSequencer.setDeckTree(deckTree, deckTree);
        expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

        await c.reviewSequencer.suspendCurrentCard();

        expect(c.reviewSequencer.currentCard.front).toEqual("Q2");
        expect(c.getDeckStats("#flashcards").totalCount).toEqual(1);
        expect(await c.file.read()).toEqual(`#flashcards Q1::A1
<!--SR:!2023-09-02,4,270,suspended-->
#flashcards Q2::A2
<!--SR:!2023-09-02,3,270-->`);
    });
});

describe("processReview", () => {
    describe("FlashcardReviewMode.Review", () => {
        describe("ReviewResponse.Reset", () => {
            test("Simple test - 3 cards all due in same deck - reset card moves to end of deck", async () => {
                const text: string = `
                    #flashcards Q1::A1 <!--SR:!2023-09-02,4,270-->
                    #flashcards Q2::A2 <!--SR:!2023-09-02,5,270-->
                    #flashcards Q3::A3 <!--SR:!2023-09-02,6,270-->`;

                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    DEFAULT_SETTINGS,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();

                // State before calling processReview
                let card = c.reviewSequencer.currentCard;
                expect(card.front).toEqual("Q1");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: 270,
                    interval: 4,
                });

                // State after calling processReview - same current card
                // (only need to check ease, interval - dueDate & delayBeforeReview are not relevant)
                await c.reviewSequencer.processReview(ReviewResponse.Reset);
                card = c.reviewSequencer.currentCard;
                expect(card.front).toEqual("Q2");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: 270,
                    interval: 5,
                });

                c.reviewSequencer.skipCurrentCard();
                card = c.reviewSequencer.currentCard;
                expect(card.front).toEqual("Q3");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: 270,
                    interval: 6,
                });

                // After skipping Q3, we should see Q1 the reset card with updated ease/interval
                c.reviewSequencer.skipCurrentCard();
                card = c.reviewSequencer.currentCard;
                expect(card.front).toEqual("Q1");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: DEFAULT_SETTINGS.baseEase,
                    interval: 1,
                });
            });

            test("Reset on a new sibling question buries siblings and moves the current card to the end", async () => {
                const settings: SRSettings = { ...DEFAULT_SETTINGS, burySiblingCards: true };
                const text: string = `
                    #flashcards This single ==question== turns into ==3 separate== ==cards==

                    #flashcards Q1::A1`;
                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    settings,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();
                const originalFileText = await c.file.read();

                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);
                await c.reviewSequencer.processReview(ReviewResponse.Reset);

                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");
                expect(await c.file.read()).toEqual(originalFileText);
                checkQuestionPostponementListCount(c, 1);

                c.reviewSequencer.skipCurrentCard();
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);
            });
        });

        describe("ReviewResponse.Again", () => {
            test("Simple test - 3 cards all due in same deck", async () => {
                // the unit testing fixed date of 2023-09-06
                const text: string = `
                    #flashcards Q1::A1 <!--SR:!2023-09-06,4,270-->
                    #flashcards Q2::A2 <!--SR:!2023-09-02,5,270-->
                    #flashcards Q3::A3 <!--SR:!2023-09-02,6,270-->`;

                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    DEFAULT_SETTINGS,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();

                // State before calling processReview
                const card = c.reviewSequencer.currentCard;
                const againCardDueDate: string = card.scheduleInfo.dueDate
                    .clone()
                    .format("YYYY-MM-DD");
                expect(card.front).toEqual("Q1");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: 270,
                    interval: 4,
                });

                await c.reviewSequencer.processReview(ReviewResponse.Again);
                expect(card.front).toEqual("Q1");
                expect(card.scheduleInfo).toMatchObject({
                    latestEase: 250,
                    interval: 0,
                });

                expect(card.scheduleInfo.dueDate.format("YYYY-MM-DD")).toEqual(againCardDueDate);
            });
        });

        describe("ReviewResponse.Easy", () => {
            test("Card schedule is updated, next card becomes current", async () => {
                const expected: Info1 = {
                    cardQ2PreReviewText: "Q2::A2 <!--SR:!2023-09-02,4,270-->",
                    cardQ2PostReviewEase: 290,
                    cardQ2PostReviewInterval: 15,
                    cardQ2PostReviewDueDate: "2023-09-21", // 15 days after the unit testing fixed date of 2023-09-06
                    cardQ2PostReviewText: `Q2::A2
<!--SR:!2023-09-21,15,290-->`,
                };
                await checkReviewResponseReviewMode(ReviewResponse.Easy, expected);
            });
        });

        describe("Checking postponement list (after card reviewed, burySiblingCards=false)", () => {
            test("reviewed question not added to postponement list; sibling cards are sequenced (not deleted)", async () => {
                const settings: SRSettings = { ...DEFAULT_SETTINGS };
                settings.burySiblingCards = false;

                const text: string = `#flashcards

#flashcards This single ==question== turns into ==3 separate== ==cards==

Q1::A1
    `;

                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    settings,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();
                expect(
                    c.cardSequencer.currentDeck.getRepItemCount(RepItemState.AnyItem, false),
                ).toEqual(4);

                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);

                // After reviewing, sibling cards still present
                await c.reviewSequencer.processReview(ReviewResponse.Easy);
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card2);
                await c.reviewSequencer.processReview(ReviewResponse.Good);
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card3);

                // After reviewing last sibling, move to next card
                await c.reviewSequencer.processReview(ReviewResponse.Hard);
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

                skipAndCheckNoRemainingCards(c);
                checkQuestionPostponementListCount(c, 0);
            });
        });

        describe("Checking postponement list (after card reviewed, burySiblingCards=true)", () => {
            test("Question with multiple cards; reviewed question added to postponement list; sibling cards are buried", async () => {
                const settings: SRSettings = { ...DEFAULT_SETTINGS };
                settings.burySiblingCards = true;

                const text: string = `
#flashcards ${clozeQuestion1}

#flashcards
Q1::A1
    `;

                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    settings,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();
                expect(
                    c.cardSequencer.currentDeck.getRepItemCount(RepItemState.AnyItem, false),
                ).toEqual(4);

                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);

                // After reviewing, sibling cards skipped
                await c.reviewSequencer.processReview(ReviewResponse.Easy);
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

                skipAndCheckNoRemainingCards(c);

                // Single question on the list ()
                checkQuestionPostponementListCount(c, 1);
            });

            test("Question with multiple cards; card reviewed as hard, after restarting the review process, that whole question skipped and next question is shown", async () => {
                const settings: SRSettings = { ...DEFAULT_SETTINGS };
                settings.burySiblingCards = true;

                let text: string = `
#flashcards ${clozeQuestion1}

#flashcards
Q1::A1
    `;

                // Simulate performing the review on 2023-09-06
                // Check that the reviewed card, scheduled for following day;
                // 2 buried cards have schedule dates with magic number indicating unreviewed card ("2000-01-01")
                setupStaticDateProviderOriginDatePlusDays(0);
                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    settings,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);
                await c.reviewSequencer.processReview(ReviewResponse.Hard);
                text = c.file.content;
                let expectedCard1Review: string = "2023-09-07,1,230";
                expect(text).toContain(
                    `<!--SR:!${expectedCard1Review}!2000-01-01,1,250!2000-01-01,1,250-->`,
                );
                checkQuestionPostponementListCount(c, 1);

                // Reset the context to the new content (that now includes the schedule info); simulate same day
                // First question not shown (as all of its cards have been "buried"); second question shown
                let daysAfterOrigin: number = 0;
                await c.resetContext(text, daysAfterOrigin);
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

                // Simulate next day 2023-09-07
                // First card (rated as hard the previous day) is reshown; now reviewed as Good
                c.clearQuestionPostponementList();
                daysAfterOrigin = 1;
                await c.resetContext(text, daysAfterOrigin);
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);
                await c.reviewSequencer.processReview(ReviewResponse.Good);
                text = c.file.content;
                expectedCard1Review = "2023-09-09,2,230";
                expect(text).toContain(
                    `<!--SR:!${expectedCard1Review}!2000-01-01,1,250!2000-01-01,1,250-->`,
                );
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

                // Simulate next day 2023-09-08
                // First card (rated as Good the previous day) is skipped; second sibling shown
                // Post review of second sibling, third sibling skipped and subsequent question Q1 shown
                c.clearQuestionPostponementList();
                daysAfterOrigin = 2;
                await c.resetContext(text, daysAfterOrigin);
                expect(c.reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card2);
                await c.reviewSequencer.processReview(ReviewResponse.Easy);
                text = c.file.content;
                expectedCard1Review = "2023-09-09,2,230";
                const expectedCard2Review: string = "2023-09-12,4,270";
                expect(text).toContain(
                    `<!--SR:!${expectedCard1Review}!${expectedCard2Review}!2000-01-01,1,250-->`,
                );
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");
            });

            test("Question with single cards; card reviewed as hard, the question is NOT added to the postponement list", async () => {
                const settings: SRSettings = { ...DEFAULT_SETTINGS };
                settings.burySiblingCards = true;

                // Question with a single card
                const text: string = "#flashcards Q1::A1";

                // Create the test context
                setupStaticDateProviderOriginDatePlusDays(0);
                const c: TestContext = TestContext.Create(
                    orderDueFirstSequential,
                    FlashcardReviewMode.Review,
                    settings,
                    text,
                );
                await c.setSequencerDeckTreeFromOriginalText();
                expect(c.reviewSequencer.currentCard.front).toEqual("Q1");

                // Review the card
                await c.reviewSequencer.processReview(ReviewResponse.Hard);

                // Check that there are no questions on the postponement list
                checkQuestionPostponementListCount(c, 0);
            });
        });

        test("Pending short-term reviews are tracked until refresh wakes them back into the queue", async () => {
            const settings: SRSettings = { ...DEFAULT_SETTINGS, burySiblingCards: true };
            const text: string = `
                #flashcards ${clozeQuestion1}
                <!--SR:!2023-09-02,4,270!2023-09-02,5,270!2023-09-02,6,270-->

                #flashcards Q1::A1`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                settings,
                text,
            );
            const originalDeck = await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const pendingSchedule = new RepItemScheduleInfoFsrs(
                moment("2023-09-06T00:10:00.000Z"),
                0,
                5.5,
                0.4,
                State.Learning,
                1,
                0,
                1,
                moment("2023-09-06T00:00:00.000Z"),
            );

            expect(reviewSequencer.hasPendingCards).toEqual(false);
            expect(reviewSequencer.nextPendingDueUnix).toBeNull();
            expect(reviewSequencer.currentNote).toEqual(reviewSequencer.currentQuestion.note);
            expect(reviewSequencer.originalDeckTree).toEqual(originalDeck);
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(pendingSchedule);

            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);

            expect(reviewSequencer.hasPendingCards).toEqual(true);
            expect(reviewSequencer.nextPendingDueUnix).toEqual(pendingSchedule.dueDateAsUnix);
            expect(reviewSequencer.currentCard.front).toEqual("Q1");

            reviewSequencer.refreshCurrentDeck();
            expect(reviewSequencer.hasPendingCards).toEqual(true);
            expect(reviewSequencer.currentCard.front).toEqual("Q1");

            setupStaticDateProviderOriginDatePlusDays(1);
            reviewSequencer.refreshCurrentDeck();

            expect(reviewSequencer.hasPendingCards).toEqual(false);
            expect(reviewSequencer.currentCard.front).toMatch(clozeQuestion1Card1);
        });

        test("Reading queue statistics does not wake pending cards before the next card boundary", async () => {
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                `#flashcards A::a <!--SR:!2023-09-02,4,270-->
#flashcards B::b <!--SR:!2023-09-02,4,270-->`,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const pendingSchedule = createPendingSchedule("2023-09-06T00:10:00.000Z");
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(pendingSchedule);

            expect(reviewSequencer.currentCard.front).toEqual("A");
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            expect(reviewSequencer.currentCard.front).toEqual("B");
            setupStaticDateProviderOriginDatePlusDays(1);

            expect(reviewSequencer.hasDuePendingCards).toEqual(true);
            reviewSequencer.getDeckStats(TopicPath.emptyPath);
            expect(reviewSequencer.hasPendingCards).toEqual(true);
            expect(reviewSequencer.currentCard.front).toEqual("B");

            reviewSequencer.refreshCurrentDeck();
            expect(reviewSequencer.hasPendingCards).toEqual(false);
            expect(reviewSequencer.currentCard.front).toEqual("A");
        });

        test("A due pending card is shown before the untouched sequential due queue", async () => {
            const text = `#flashcards A::a <!--SR:!2023-09-02,4,270-->
#flashcards B::b <!--SR:!2023-09-02,4,270-->
#flashcards C::c <!--SR:!2023-09-02,4,270-->`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const pendingSchedule = new RepItemScheduleInfoFsrs(
                moment("2023-09-06T00:10:00.000Z"),
                0,
                5.5,
                0.4,
                State.Learning,
                1,
                0,
                1,
                moment("2023-09-06T00:00:00.000Z"),
            );
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(pendingSchedule);

            expect(reviewSequencer.currentCard.front).toEqual("A");
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Again);
            expect(reviewSequencer.currentCard.front).toEqual("B");

            setupStaticDateProviderOriginDatePlusDays(1);
            reviewSequencer.refreshCurrentDeck();

            expect(reviewSequencer.currentCard.front).toEqual("A");
            expect(reviewSequencer.hasPendingCards).toEqual(false);
        });

        test("Due pending cards are requeued in ascending due order", async () => {
            const text = `#flashcards A::a <!--SR:!2023-09-02,4,270-->
#flashcards B::b <!--SR:!2023-09-02,4,270-->
#flashcards C::c <!--SR:!2023-09-02,4,270-->`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const pendingSchedules: Record<string, RepItemScheduleInfoFsrs> = {
                A: createPendingSchedule("2023-09-06T10:05:00.000Z"),
                B: createPendingSchedule("2023-09-06T10:03:00.000Z"),
                C: createPendingSchedule("2023-09-06T10:04:00.000Z"),
            };
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockImplementation(
                (_response, card) => pendingSchedules[card.front],
            );

            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            setupStaticDateProviderOriginDatePlusDays(1);

            reviewSequencer.refreshCurrentDeck();
            expect(reviewSequencer.currentCard.front).toEqual("B");
            c.cardSequencer.nextRepItem();
            expect(reviewSequencer.currentCard.front).toEqual("C");
            c.cardSequencer.nextRepItem();
            expect(reviewSequencer.currentCard.front).toEqual("A");
        });

        test.each([
            ["DueFirstSequential", orderDueFirstSequential],
            ["NewFirstSequential", orderNewFirstSequential],
            [
                "DueFirstRandom",
                {
                    repItemOrder: RepItemOrder.DueFirstRandom,
                    deckOrder: DeckOrder.PrevDeckComplete_Sequential,
                },
            ],
            [
                "EveryCardRandomDeckAndCard",
                {
                    repItemOrder: RepItemOrder.EveryCardRandomDeckAndCard,
                    deckOrder: DeckOrder.PrevDeckComplete_Sequential,
                },
            ],
            [
                "random deck selection",
                {
                    repItemOrder: RepItemOrder.DueFirstSequential,
                    deckOrder: DeckOrder.PrevDeckComplete_Random,
                },
            ],
        ])("A due pending card remains selectable with %s", async (_name, iteratorOrder) => {
            setupStaticRandomNumberProvider();
            setupNextRandomNumber({ lower: 0, upper: 1, next: 0 });
            const c: TestContext = TestContext.Create(
                iteratorOrder,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                `#flashcards/alpha A::a <!--SR:!2023-09-02,4,270-->
#flashcards/beta B::b <!--SR:!2023-09-02,4,270-->`,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(
                createPendingSchedule("2023-09-06T00:10:00.000Z"),
            );

            expect(reviewSequencer.currentCard.front).toEqual("A");
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            setupStaticDateProviderOriginDatePlusDays(1);
            reviewSequencer.refreshCurrentDeck();

            expect(reviewSequencer.hasPendingCards).toEqual(false);
            expect(reviewSequencer.currentCard.front).toEqual("A");
        });

        test("A due multi-deck card is restored when reviewing its selected subdeck", async () => {
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                `#flashcards/parent #flashcards/parent/child
A::a <!--SR:!2023-09-02,4,270-->
#flashcards/parent/child
B::b <!--SR:!2023-09-02,4,270-->`,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(
                createPendingSchedule("2023-09-06T00:10:00.000Z"),
            );

            expect(reviewSequencer.currentCard.front).toEqual("A");
            await reviewSequencer.processReviewReviewMode(ReviewResponse.Good);
            setupStaticDateProviderOriginDatePlusDays(1);
            reviewSequencer.setCurrentDeck(
                TopicPath.getTopicPathFromTag("#flashcards/parent/child"),
            );

            expect(reviewSequencer.hasPendingCards).toEqual(false);
            expect(reviewSequencer.currentCard.front).toEqual("A");
        });

        test("Pending cards without stored due dates keep an undefined pending timestamp", async () => {
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                "#flashcards Q1::A1",
            );
            await c.setSequencerDeckTreeFromOriginalText();

            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const internalSequencer = reviewSequencer as unknown as {
                handlePendingRequeue(): Promise<void>;
            };
            await internalSequencer.handlePendingRequeue();

            expect(reviewSequencer.hasPendingCards).toEqual(true);
            expect(Number.isNaN(reviewSequencer.nextPendingDueUnix)).toEqual(true);
        });

        test("Pending reversed cards can be buried when random order shows the back first", async () => {
            setupStaticRandomNumberProvider();
            setupNextRandomNumber({ lower: 0, upper: 1, next: 1 });

            const settings: SRSettings = { ...DEFAULT_SETTINGS, burySiblingCards: true };
            const randomOrder: IIteratorOrder = {
                repItemOrder: RepItemOrder.NewFirstRandom,
                deckOrder: DeckOrder.PrevDeckComplete_Sequential,
            };
            const c: TestContext = TestContext.Create(
                randomOrder,
                FlashcardReviewMode.Review,
                settings,
                "#flashcards A:::B",
            );
            await c.setSequencerDeckTreeFromOriginalText();
            const reviewSequencer = c.reviewSequencer as FlashcardReviewSequencer;
            const pendingSchedule = new RepItemScheduleInfoFsrs(
                moment("2023-09-06T00:10:00.000Z"),
                0,
                5.5,
                0.4,
                State.Learning,
                1,
                0,
                1,
                moment("2023-09-06T00:00:00.000Z"),
            );
            jest.spyOn(reviewSequencer, "determineCardSchedule").mockReturnValue(pendingSchedule);

            expect(reviewSequencer.currentCard.front).toEqual("B");
            await expect(
                reviewSequencer.processReviewReviewMode(ReviewResponse.Good),
            ).resolves.toBeUndefined();

            expect(reviewSequencer.hasPendingCards).toEqual(true);
            expect(reviewSequencer.hasCurrentCard).toEqual(false);
            checkQuestionPostponementListCount(c, 1);
        });

        test("Answer includes MathJax within $$", async () => {
            const fileText: string = `#flashcards
What is Newton's equation for gravitational force
?
$$\\huge F_g=\\frac {G m_1 m_2}{d^2}$$`;

            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                fileText,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            expect(c.reviewSequencer.currentCard.front).toContain("What is Newton's equation");

            // Reviewing the card doesn't change the question, only adds the schedule info
            await c.reviewSequencer.processReview(ReviewResponse.Easy);
            const expectedFileText: string = `${fileText}
<!--SR:!2023-09-10,4,270-->`;

            const actual: string = await c.file.read();
            expect(actual).toEqual(expectedFileText);
        });
    });

    describe("Checking leading/trailing spaces", () => {
        test("Leading spaces are retained post review", async () => {
            // https://github.com/st3v3nmw/obsidian-spaced-repetition/issues/800
            const settings: SRSettings = { ...DEFAULT_SETTINGS };
            settings.burySiblingCards = true;
            const indent: string = "    ";

            // Note that "- bar?::baz" is intentionally indented
            const text: string = `#flashcards
- foo
${indent}- bar?::baz
`;

            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                settings,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();

            expect(c.reviewSequencer.currentCard.front).toMatch(`${indent}- bar?`);

            // After reviewing, check the text (explicitly text includes the whitespace before "- bar?::baz"at)
            await c.reviewSequencer.processReview(ReviewResponse.Easy);
            const expectedText: string = `${text}<!--SR:!2023-09-10,4,270-->\n`;
            expect(await c.file.read()).toEqual(expectedText);
        });
    });

    describe("FlashcardReviewMode.Cram", () => {
        describe("ReviewResponse.Easy", () => {
            test("Next card after reviewed card becomes current; reviewed easy card doesn't resurface", async () => {
                // [Q1, Q2, Q3] review Q1, then current becomes Q2
                const c: TestContext = await checkReviewResponseCramMode(ReviewResponse.Easy);
                expect(c.reviewSequencer.currentCard.front).toEqual("Q2");
                skipThenCheckCardFront(c.reviewSequencer, "Q3");
                skipThenCheckCardFront(c.reviewSequencer, "Q4");

                c.reviewSequencer.skipCurrentCard();
                expect(c.reviewSequencer.hasCurrentCard).toEqual(false);
            });
        });

        describe("ReviewResponse.Hard", () => {
            test("Next card after reviewed card becomes current; reviewed hard card seen again", async () => {
                // [Q1, Q2, Q3] review Q1, then current becomes Q2
                const c: TestContext = await checkReviewResponseCramMode(ReviewResponse.Hard);
                expect(c.reviewSequencer.currentCard.front).toEqual("Q2");
                skipThenCheckCardFront(c.reviewSequencer, "Q3");
                skipThenCheckCardFront(c.reviewSequencer, "Q4");
                skipThenCheckCardFront(c.reviewSequencer, "Q1");

                c.reviewSequencer.skipCurrentCard();
                expect(c.reviewSequencer.hasCurrentCard).toEqual(false);
            });
        });
    });
});

describe("updateCurrentQuestionTextAndCards", () => {
    const space: string = " ";

    describe("Checking update to file", () => {
        describe("Cloze card type", () => {
            test("Question has schedule on following line before/after update", async () => {
                const text: string = `

#flashcards This single ==question== turns into ==3 separate== ==cards==`;

                const updatedQ: string = "This single ==question== turns into 2 separate ==cards==";
                const originalStr: string =
                    "#flashcards This single ==question== turns into ==3 separate== ==cards==";
                const updatedStr: string =
                    "#flashcards This single ==question== turns into 2 separate ==cards==";
                await checkupdateClozeCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    updatedStr,
                    DEFAULT_SETTINGS,
                );
            });
        });

        describe("Single line card type; Settings - schedule on following line", () => {
            test("Question has schedule on following line before/after update", async () => {
                const text: string = `
#flashcards Q1::A1

#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->

#flashcards Q3::A3`;

                const updatedQ: string =
                    "A much more in depth question::A much more detailed answer";
                const originalStr: string = `#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->`;
                const updatedStr: string = `#flashcards A much more in depth question::A much more detailed answer
<!--SR:!2023-09-02,4,270-->`;
                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    updatedStr,
                    DEFAULT_SETTINGS,
                );
            });

            test("Question has schedule on same line (but pushed to following line due to settings)", async () => {
                const text: string = `
#flashcards Q1::A1

#flashcards Q2::A2 <!--SR:!2023-09-02,4,270-->

#flashcards Q3::A3`;

                const updatedQ: string =
                    "A much more in depth question::A much more detailed answer";
                const originalStr: string = "#flashcards Q2::A2 <!--SR:!2023-09-02,4,270-->";
                const expectedUpdatedStr: string = `#flashcards A much more in depth question::A much more detailed answer
<!--SR:!2023-09-02,4,270-->`;
                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    expectedUpdatedStr,
                    DEFAULT_SETTINGS,
                );
            });
        });

        describe("Single line card type; Settings - schedule on same line", () => {
            const settings: SRSettings = { ...DEFAULT_SETTINGS };
            settings.cardCommentOnSameLine = true;

            test("Question has schedule on same line before/after", async () => {
                const text1: string = `
#flashcards Q1::A1

#flashcards Q2::A2 <!--SR:!2023-09-02,4,270-->

#flashcards Q3::A3`;

                const updatedQ: string =
                    "A much more in depth question::A much more detailed answer";
                const originalStr: string = "#flashcards Q2::A2 <!--SR:!2023-09-02,4,270-->";
                const updatedStr: string =
                    "#flashcards A much more in depth question::A much more detailed answer <!--SR:!2023-09-02,4,270-->";
                await checkupdateCurrentQuestionTextAndCards(
                    text1,
                    updatedQ,
                    originalStr,
                    updatedStr,
                    settings,
                );
            });

            test("Question has schedule on following line (but placed on same line due to settings)", async () => {
                const text: string = `
#flashcards Q1::A1

#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->

#flashcards Q3::A3`;

                const updatedQ: string =
                    "A much more in depth question::A much more detailed answer";
                const originalStr: string = `#flashcards Q2::A2
<!--SR:!2023-09-02,4,270-->`;
                const updatedStr: string =
                    "#flashcards A much more in depth question::A much more detailed answer <!--SR:!2023-09-02,4,270-->";
                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    updatedStr,
                    settings,
                );
            });
        });

        describe("Multiline card type; Settings - schedule on following line", () => {
            test("Question starts immediately after tag; Existing schedule present", async () => {
                const originalStr: string = `Q2
?
A2
<!--SR:!2023-09-02,4,270-->`;

                const text: string = `
#flashcards Q1::A1

#flashcards ${originalStr}

#flashcards Q3::A3`;

                const updatedQ: string = `Multiline question
Question starting immediately after tag
?
A2 (answer now includes more detail)
extra answer line 2`;

                const expectedUpdatedStr: string = `Multiline question
Question starting immediately after tag
?
A2 (answer now includes more detail)
extra answer line 2
<!--SR:!2023-09-02,4,270-->`;

                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    expectedUpdatedStr,
                    DEFAULT_SETTINGS,
                );
            });

            test("Question starts on same line as tag (after two spaces); Existing schedule present", async () => {
                const originalStr: string = `Q2
?
A2
<!--SR:!2023-09-02,4,270-->`;

                const text: string = `
#flashcards Q1::A1

#flashcards${space}${space}${originalStr}

#flashcards Q3::A3`;

                const updatedQ: string = `Multiline question
Question starting immediately after tag
?
A2 (answer now includes more detail)
extra answer line 2`;

                const expectedUpdatedStr: string = `Multiline question
Question starting immediately after tag
?
A2 (answer now includes more detail)
extra answer line 2
<!--SR:!2023-09-02,4,270-->`;

                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    expectedUpdatedStr,
                    DEFAULT_SETTINGS,
                );
            });

            test("Question starts line after tag; Existing schedule present", async () => {
                const originalStr: string = `#flashcards
Q2
?
A2
<!--SR:!2023-09-02,4,270-->`;

                const text: string = `
#flashcards Q1::A1

${originalStr}

#flashcards Q3::A3`;

                const updatedQ: string = `Multiline question
Question starting line after tag
?
A2 (answer now includes more detail)
extra answer line 2`;

                const expectedUpdatedStr: string = `#flashcards
Multiline question
Question starting line after tag
?
A2 (answer now includes more detail)
extra answer line 2
<!--SR:!2023-09-02,4,270-->`;

                await checkupdateCurrentQuestionTextAndCards(
                    text,
                    updatedQ,
                    originalStr,
                    expectedUpdatedStr,
                    DEFAULT_SETTINGS,
                );
            });

            test("Question starts line after tag (no white space after tag); New card", async () => {
                const originalQuestionStr: string = `#flashcards
Q2
?
A2`;

                const fileText: string = `
${originalQuestionStr}

#flashcards Q1::A1

#flashcards Q3::A3`;

                const updatedQuestionText: string = `Multiline question
Question starting immediately after tag
?
A2 (answer now includes more detail)
extra answer line 2`;

                const expectedUpdatedStr: string = `#flashcards
${updatedQuestionText}`;

                await checkupdateCurrentQuestionTextAndCards(
                    fileText,
                    updatedQuestionText,
                    originalQuestionStr,
                    expectedUpdatedStr,
                    DEFAULT_SETTINGS,
                );
            });
        });
    });
});

describe("getDeckStats", () => {
    describe("Multi level deck with some new and due cards", () => {
        test("Initial multi level stats", async () => {
            const text: string = `#flashcards/sub-deck
Q1::A1
Q2::A2
Q3::A3
Q4::A4 <!--SR:!2023-01-21,15,290-->
`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            expect(c.getDeckStats("#flashcards")).toEqual(new DeckStats(4, 1, 3, 4, 0, 0, 0, 1, 1));
        });
    });

    describe("Single level deck with some new and due cards", () => {
        test("Initial stats", async () => {
            const text: string = `#flashcards
Q1::A1
Q2::A2
Q3::A3
Q4::A4 <!--SR:!2023-01-21,15,290-->
`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();
            expect(c.getDeckStats("#flashcards")).toEqual(new DeckStats(4, 1, 3, 4, 1, 3, 4, 0, 1));
        });

        test("Reduction in due count after skipping card", async () => {
            const text: string = `#flashcards
Q1::A1
Q2::A2
Q3::A3
Q4::A4 <!--SR:!2023-01-21,15,290-->
`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();

            expect(c.reviewSequencer.currentCard.front).toEqual("Q4"); // This is the first card as we are using orderDueFirstSequential
            expect(c.getDeckStats("#flashcards")).toEqual(new DeckStats(4, 1, 3, 4, 1, 3, 4, 0, 1));
            c.reviewSequencer.skipCurrentCard();
            // One less due card
            expect(c.getDeckStats("#flashcards")).toEqual(new DeckStats(4, 0, 3, 3, 0, 3, 3, 0, 1));
        });

        test("Change in stats after reviewing each card", async () => {
            const text: string = `#flashcards
Q1::A1
Q2::A2
Q3::A3
Q4::A4 <!--SR:!2023-01-21,15,290-->
`;
            const c: TestContext = TestContext.Create(
                orderDueFirstSequential,
                FlashcardReviewMode.Review,
                DEFAULT_SETTINGS,
                text,
            );
            await c.setSequencerDeckTreeFromOriginalText();

            await checkStats(c, "#flashcards", [
                [new DeckStats(4, 1, 3, 4, 1, 3, 4, 0, 1), "Q4", ReviewResponse.Easy], // This is the first card as we are using orderDueFirstSequential
                [new DeckStats(4, 0, 3, 3, 0, 3, 3, 0, 1), "Q1", ReviewResponse.Easy], // Iterated through all the due cards, now the new ones
                [new DeckStats(4, 0, 2, 2, 0, 2, 2, 0, 1), "Q2", ReviewResponse.Easy],
            ]);
        });
    });
});

async function checkStats(
    c: TestContext,
    topicPath: string,
    expectedStats: [DeckStats, string, ReviewResponse][],
): Promise<void> {
    for (const item of expectedStats) {
        const [expectedDeckStats, expectedCardFront, reviewResponse] = item;
        expect(c.getDeckStats(topicPath)).toEqual(expectedDeckStats);
        if (expectedCardFront)
            expect(c.reviewSequencer.currentCard.front).toEqual(expectedCardFront);
        if (reviewResponse !== null && reviewResponse !== undefined)
            await c.reviewSequencer.processReview(reviewResponse);
    }
}

describe("Sequences", () => {
    test("Update question text, followed by review response", async () => {
        const text1: string = `
#flashcards Q2::A2

#flashcards Q3::A3`;

        // Do the update step
        const updatedQ: string = "A much more in depth question::A much more detailed answer";
        const originalStr: string = "#flashcards Q2::A2";
        const updatedStr: string =
            "#flashcards A much more in depth question::A much more detailed answer";

        const c: TestContext = await checkupdateCurrentQuestionTextAndCards(
            text1,
            updatedQ,
            originalStr,
            updatedStr,
            DEFAULT_SETTINGS,
        );

        // Now do the review step
        await c.reviewSequencer.processReview(ReviewResponse.Hard);

        // Schedule for the reviewed card has been updated
        const expectedText: string = `
${updatedStr}
<!--SR:!2023-09-07,1,230-->

#flashcards Q3::A3`;

        expect(await c.file.read()).toEqual(expectedText);
    });
});

function checkQuestionPostponementListCount(c: TestContext, expectedListLength: number) {
    expect(c.questionPostponementList.list.length).toEqual(expectedListLength);
}

function skipAndCheckNoRemainingCards(c: TestContext) {
    c.reviewSequencer.skipCurrentCard();
    expect(c.reviewSequencer.hasCurrentCard).toEqual(false);
}

async function checkupdateCurrentQuestionTextAndCards(
    noteText: string,
    updatedQ: string,
    originalStr: string,
    updatedStr: string,
    settings: SRSettings,
): Promise<TestContext> {
    const c: TestContext = TestContext.Create(
        orderDueFirstSequential,
        FlashcardReviewMode.Review,
        settings,
        noteText,
    );
    await c.setSequencerDeckTreeFromOriginalText();
    expect(c.reviewSequencer.currentCard.front).toEqual("Q2");

    await c.reviewSequencer.updateCurrentQuestionTextAndCards(updatedQ);

    // originalText should remain the same except for the specific substring change from originalStr => updatedStr
    if (!c.originalText.includes(originalStr)) {
        console.warn(`Text not found: ${originalStr}`);
    }
    const expectedFileText: string = c.originalText.replace(originalStr, updatedStr);
    expect(await c.file.read()).toEqual(expectedFileText);
    return c;
}

async function checkupdateClozeCurrentQuestionTextAndCards(
    noteText: string,
    updatedQ: string,
    originalStr: string,
    updatedStr: string,
    settings: SRSettings,
): Promise<TestContext> {
    const c: TestContext = TestContext.Create(
        orderDueFirstSequential,
        FlashcardReviewMode.Review,
        settings,
        noteText,
    );
    await c.setSequencerDeckTreeFromOriginalText();
    expect(c.reviewSequencer.currentCard.front).toEqual(
        "This single <span style='color:#2196f3'>[...]</span> turns into 3 separate cards",
    );

    await c.reviewSequencer.updateCurrentQuestionTextAndCards(updatedQ);

    // originalText should remain the same except for the specific substring change from originalStr => updatedStr
    if (!c.originalText.includes(originalStr)) {
        console.warn(`Text not found: ${originalStr}`);
    }
    const expectedFileText: string = c.originalText.replace(originalStr, updatedStr);
    expect(await c.file.read()).toEqual(expectedFileText);
    return c;
}

describe("\\cloze{answer}{hint} math cloze cards (end-to-end)", () => {
    test("registers as a cloze card and places the SR comment after the $$ block", async () => {
        const text = "#flashcards\n\n$$\n\\cloze{E}{} = mc^2\n$$\n";
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        await c.setSequencerDeckTreeFromOriginalText();

        // Registered as one cloze card: front occludes the answer, back reveals it (both in $$).
        expect(c.cardSequencer.currentDeck.getRepItemCount(RepItemState.AnyItem, false)).toEqual(1);
        expect(c.reviewSequencer.currentCard.front).toBe(
            "$$\n{\\color{#2196f3}{[\\ldots]}} = mc^2\n$$",
        );
        expect(c.reviewSequencer.currentCard.back).toBe("$$\n{\\color{#2196f3}{E}} = mc^2\n$$");

        await c.reviewSequencer.processReview(ReviewResponse.Easy);
        const out: string = c.file.content;

        // The math block is preserved verbatim (nothing injected inside it) ...
        expect(out).toContain("$$\n\\cloze{E}{} = mc^2\n$$");
        // ... and the SR comment sits AFTER the closing $$, i.e. outside the math.
        expect(out).toMatch(/\$\$\n<!--SR:!/);
        expect(out.indexOf("<!--SR:")).toBeGreaterThan(out.lastIndexOf("$$"));
    });

    test("multiple \\cloze in one block become sibling cards", async () => {
        const text = "#flashcards\n\n$$\n\\cloze{a^2}{} + \\cloze{b^2}{} = c^2\n$$\n";
        const c: TestContext = TestContext.Create(
            orderDueFirstSequential,
            FlashcardReviewMode.Review,
            DEFAULT_SETTINGS,
            text,
        );
        await c.setSequencerDeckTreeFromOriginalText();

        expect(c.cardSequencer.currentDeck.getRepItemCount(RepItemState.AnyItem, false)).toEqual(2);
    });
});

import "src/ui/obsidian-ui-components/content-container/card-container/card-container.css";
import moment from "moment";
import { App, Platform } from "obsidian";

import { CardType } from "src/data/data-structures/card/questions/question";
import { SRSettings } from "src/data/settings";
import { t } from "src/lang/helpers";
import type SRPlugin from "src/main";
import { RepItemScheduleInfo } from "src/scheduling/algorithms/base/rep-item-schedule-info";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { FlashcardReviewMode } from "src/scheduling/flashcard-review-sequencer";
import ContextSectionComponent from "src/ui/obsidian-ui-components/content-container/card-container/context-section/context-section";
import ResponseSectionComponent from "src/ui/obsidian-ui-components/content-container/card-container/response-section/response-section";
import CardToolbarComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar";
import {
    CardState,
    SessionData,
} from "src/ui/obsidian-ui-components/content-container/content-manager";
import { ConfirmationModal } from "src/ui/obsidian-ui-components/modals/confirmation-modal";
import { escapeHtml } from "src/utils/escape-html";
import {
    applyMultipleChoiceOrder,
    convertTaskFreeMultipleChoiceToChecklists,
    createGroupedShuffleOrder,
    extractCorrectOptionFlags,
    getMultipleChoiceBackClasses,
    getMultipleChoiceOptionIndexFromKey,
    getTopLevelTaskListItems,
    isMultiSelectQuestion,
    OrderedMultipleChoiceOption,
    sanitizeFrontOptionElement,
    shouldIgnoreMultipleChoiceClick,
} from "src/utils/multiple-choice";
import EmulatedPlatform from "src/utils/platform-detector";
import { RenderMarkdownWrapper } from "src/utils/renderers";

// TODO: Refactor cloze rendering into the renderers file
export class CardContainer {
    private app: App;
    private plugin: SRPlugin;
    private cardState: CardState;

    private view: HTMLDivElement;

    private toolbar: CardToolbarComponent;
    private contextSection: ContextSectionComponent | null = null;

    private scrollWrapper: HTMLDivElement;
    private content: HTMLDivElement;
    private pendingClock: HTMLDivElement | null = null;
    private pendingResumeTimeout: number | null = null;

    private response: ResponseSectionComponent;

    private clozeInputs: NodeListOf<HTMLInputElement> | null = null;
    private clozeAnswers: NodeListOf<Element> | null = null;
    private selectedMultipleChoiceIndices: Set<number> = new Set();
    private isMultiSelectMultipleChoice = false;
    private multipleChoiceOrder: number[] | null = null;
    private multipleChoiceOptionEntries: OrderedMultipleChoiceOption[] = [];

    private processReviewHandler: (response: ReviewResponse) => Promise<void>;
    private skipCardHandler: () => void;
    private suspendCardHandler: () => Promise<void>;
    private showAnswerHandler: () => void;
    private jumpToCardHandler: () => Promise<void>;

    constructor(
        app: App,
        plugin: SRPlugin,
        settings: SRSettings,
        parentEl: HTMLElement,
        deleteCurrentCard: () => void,
        backToDeckHandler: () => Promise<void>,
        editCardHandler: () => void,
        processReviewHandler: (response: ReviewResponse) => Promise<void>,
        skipCardHandler: () => void,
        suspendCardHandler: () => Promise<void>,
        showAnswerHandler: () => void,
        jumpToCurrentCardHandler: () => Promise<void>,
        displayCurrentCardInfoNoticeHandler: () => void,
        closeModal?: () => void,
    ) {
        // Init properties
        this.app = app;
        this.plugin = plugin;
        this.cardState = CardState.Closed;
        this.processReviewHandler = processReviewHandler;
        this.skipCardHandler = skipCardHandler;
        this.suspendCardHandler = suspendCardHandler;
        this.showAnswerHandler = showAnswerHandler;
        this.jumpToCardHandler = jumpToCurrentCardHandler;

        // Build ui
        this.view = parentEl.createDiv();
        this.view.addClasses(["sr-container", "sr-card-container", "sr-is-hidden"]);

        this.setCustomHotKeyState(settings.useCustomHotkeys);

        this.toolbar = new CardToolbarComponent(
            this.view,
            settings.showDeleteButtonInCardView,
            deleteCurrentCard,
            backToDeckHandler,
            editCardHandler,
            jumpToCurrentCardHandler,
            displayCurrentCardInfoNoticeHandler,
            this.skipCardHandler,
            this.suspendCardHandler,
            () => {
                new ConfirmationModal(
                    app,
                    t("DELETE_SCHEDULING_DATA_OF_CURRENT_CARD"),
                    t("CONFIRM_SCHEDULING_DATA_DELETION_OF_CURRENT_CARD"),
                    t("SCHEDULING_DATA_DELETION_IN_PROGRESS_OF_CURRENT_CARD"),
                    async () => {
                        await this.processReviewHandler(ReviewResponse.Reset);
                    },
                ).open();
            },
            closeModal,
        );

        this.scrollWrapper = this.view.createDiv();
        this.scrollWrapper.addClass("sr-scroll-wrapper");

        this.content = this.scrollWrapper.createDiv();
        this.content.addClass("sr-content");

        this.response = new ResponseSectionComponent(
            this.view,
            settings,
            this.showAnswerHandler,
            this.processReviewHandler,
        );
    }

    // #region -> public methods

    /**
     * Shows the FlashcardView if it is hidden
     */
    async openSession(sessionData: SessionData, settings: SRSettings) {
        // Prevents rest of code, from running if this was executed multiple times after one another
        if (!this.view.hasClass("sr-is-hidden")) {
            return;
        }

        await this.drawCardFront(sessionData, settings);

        this.view.removeClass("sr-is-hidden");
        activeDocument.addEventListener("keydown", this._keydownHandler);
    }

    /**
     * Hides the FlashcardView if it is visible
     */
    closeSession() {
        // Prevents the rest of code, from running if this was executed multiple times after one another

        if (this.view.hasClass("sr-is-hidden")) {
            return;
        }
        if (this.pendingResumeTimeout !== null) {
            window.clearTimeout(this.pendingResumeTimeout);
            this.pendingResumeTimeout = null;
        }
        this.cardState = CardState.Closed;
        activeDocument.removeEventListener("keydown", this._keydownHandler);
        this.view.addClass("sr-is-hidden");
    }

    /**
     * Blocks the key input to the FlashcardView
     *
     * @param block
     */
    blockKeyInput(block: boolean) {
        if (block) {
            activeDocument.addEventListener("keydown", this._keydownHandler);
        } else {
            activeDocument.removeEventListener("keydown", this._keydownHandler);
        }
    }

    public async drawCardFront(sessionData: SessionData, settings: SRSettings) {
        this.selectedMultipleChoiceIndices.clear();
        this.isMultiSelectMultipleChoice = false;
        this.multipleChoiceOrder = null;
        this.toolbar.setResetButtonDisabled(true);
        // Update current deck info
        this.cardState = sessionData.cardData.currentCardState;

        this._updateInfoBar(sessionData, settings.flashcardCardOrder);

        // Update card content
        await this.drawCardFrontContent(sessionData, settings);

        // Update response buttons
        this.response.resetResponseButtons();

        // Setup cloze input listeners
        this._setupClozeInputListeners();

        // auto-focus the first cloze input if this card is a cloze card
        if (sessionData.currentQuestion.questionType === CardType.Cloze) {
            const firstInput: HTMLInputElement | null =
                activeDocument.querySelector(".cloze-input");
            if (firstInput) {
                firstInput.focus();
            }
        }
    }

    private drawCardContext(sessionData: SessionData, settings: SRSettings, showAnswers = false) {
        if (settings.showContextInCards) {
            this.contextSection = new ContextSectionComponent(this.content);
            this.contextSection.updateCardContext(
                settings.showContextInCards,
                sessionData.currentQuestion,
                sessionData.currentNote,
                settings.clozePatterns,
                showAnswers,
            );
        }
    }

    private selectMultipleChoiceOption(li: HTMLElement, optionIndex: number): void {
        if (this.isMultiSelectMultipleChoice) {
            if (this.selectedMultipleChoiceIndices.has(optionIndex)) {
                this.selectedMultipleChoiceIndices.delete(optionIndex);
            } else {
                this.selectedMultipleChoiceIndices.add(optionIndex);
            }
            const isSelected = this.selectedMultipleChoiceIndices.has(optionIndex);
            li.classList.toggle("sr-multiple-choice-selected", isSelected);
            li.setAttribute("aria-checked", String(isSelected));
            return;
        }

        this.selectedMultipleChoiceIndices.clear();
        this.selectedMultipleChoiceIndices.add(optionIndex);
        li.addClass("sr-multiple-choice-selected");
        li.setAttribute("aria-pressed", "true");
        this.showAnswerHandler();
    }

    private async drawCardFrontContent(sessionData: SessionData, settings: SRSettings) {
        this.multipleChoiceOptionEntries = [];
        // Update card content
        this.content.empty();

        // Create context section
        this.drawCardContext(sessionData, settings);

        // Build card content
        const wrapper: RenderMarkdownWrapper = new RenderMarkdownWrapper(
            this.app,
            this.plugin,
            sessionData.currentNote.filePath,
        );

        const rawFront = sessionData.cardData.currentCard.front.trimStart();
        const frontMarkdown =
            sessionData.currentQuestion.questionType !== CardType.Cloze
                ? convertTaskFreeMultipleChoiceToChecklists(rawFront)
                : rawFront;

        await wrapper.renderMarkdownWrapper(
            frontMarkdown,
            this.content,
            sessionData.currentQuestion.questionText.textDirection,
            // sessionData.cardData.currentCardState
        );
        // Set scroll position back to top
        this.content.scrollTop = 0;

        // Process multiple choice checkboxes (skip cloze cards since their back side does not re-render front content)
        if (sessionData.currentQuestion.questionType !== CardType.Cloze) {
            const listItems = getTopLevelTaskListItems(this.content);
            const correctFlags = extractCorrectOptionFlags(listItems);
            this.isMultiSelectMultipleChoice = isMultiSelectQuestion(correctFlags);

            if (this.cardState === CardState.Front) {
                this.multipleChoiceOrder =
                    settings.shuffleMultipleChoiceOptions && listItems.length > 1
                        ? createGroupedShuffleOrder(listItems)
                        : null;
            }

            const orderedItems = this.multipleChoiceOrder
                ? applyMultipleChoiceOrder(listItems, this.multipleChoiceOrder)
                : listItems.map((element, originalIndex) => ({ element, originalIndex }));

            orderedItems.forEach((entry, visualIdx) => {
                const { element: li, originalIndex } = entry;
                li.addClass("sr-multiple-choice-option");
                if (visualIdx < 9) {
                    li.dataset.optionIndex = String(visualIdx + 1);
                }
                this.multipleChoiceOptionEntries.push(entry);

                if (this.cardState === CardState.Back) {
                    li.setAttribute("aria-disabled", "true");
                    const backClasses = getMultipleChoiceBackClasses(
                        correctFlags[originalIndex],
                        this.selectedMultipleChoiceIndices.has(originalIndex),
                        this.isMultiSelectMultipleChoice,
                    );
                    if (backClasses.length > 0) {
                        li.addClasses(backClasses);
                    }
                } else if (this.cardState === CardState.Front) {
                    sanitizeFrontOptionElement(li);
                    li.setAttribute("tabindex", "0");
                    if (this.isMultiSelectMultipleChoice) {
                        li.setAttribute("role", "checkbox");
                        li.setAttribute("aria-checked", "false");
                    } else {
                        li.setAttribute("role", "button");
                        li.setAttribute("aria-pressed", "false");
                    }
                    li.addEventListener("click", (e: Event) => {
                        const selectionText = activeDocument.getSelection()?.toString() ?? "";
                        if (shouldIgnoreMultipleChoiceClick(e.target, selectionText)) {
                            return;
                        }
                        e.preventDefault();
                        e.stopPropagation();
                        this.selectMultipleChoiceOption(li, originalIndex);
                    });
                    li.addEventListener("keydown", (e: KeyboardEvent) => {
                        if (
                            this.isMultiSelectMultipleChoice &&
                            (e.ctrlKey || e.metaKey) &&
                            e.key === "Enter"
                        ) {
                            e.preventDefault();
                            e.stopPropagation();
                            this.showAnswerHandler();
                            return;
                        }
                        if (
                            !e.ctrlKey &&
                            !e.metaKey &&
                            !e.altKey &&
                            (e.key === "Enter" || e.key === " ")
                        ) {
                            e.preventDefault();
                            e.stopPropagation();
                            this.selectMultipleChoiceOption(li, originalIndex);
                        }
                    });
                }
            });
        }
    }

    public drawPendingState(nextPendingDueUnix: number): void {
        this.toolbar.setResetButtonDisabled(true);
        this.cardState = CardState.Front;
        this.content.empty();
        this.response.hideAllButtons();
        this.pendingClock = this.content.createDiv({
            cls: "sr-centered",
        });

        const updatePendingClock = () => {
            const startTime = moment();
            const endTime = moment(nextPendingDueUnix);

            // Calculate the difference in milliseconds
            const duration = moment.duration(endTime.diff(startTime));

            const hours = Math.floor(duration.asHours());
            const minutes = duration.minutes();
            const seconds = duration.seconds();

            const formatted = `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

            this.pendingClock?.setText(
                `Waiting for the next FSRS review step. Next card due in ${formatted} (HH:mm:ss).`,
            );
            this.pendingResumeTimeout = window.setTimeout(() => {
                updatePendingClock();
            }, 1000);
        };

        updatePendingClock();
    }

    // #region -> Deck Info

    private setCustomHotKeyState(state: boolean) {
        if (state) {
            if (!this.view.hasClass("sr-custom-hotkeys")) {
                this.view.addClass("sr-custom-hotkeys");
            }
        } else {
            if (this.view.hasClass("sr-custom-hotkeys")) {
                this.view.removeClass("sr-custom-hotkeys");
            }
        }
    }

    private _updateInfoBar(sessionData: SessionData, flashcardCardOrder: string) {
        if (sessionData.deckData.chosenDeck === null || sessionData.deckData.currentDeck === null)
            return;

        this.toolbar.updateInfo(
            sessionData.deckData.chosenDeck,
            sessionData.deckData.currentDeck,
            sessionData.deckData.chosenDeckStats,
            sessionData.deckData.currentDeckStats,
            sessionData.totalCardsInSession,
            sessionData.totalDecksInSession,
            sessionData.deckData.currentDeckTotalCardsInQueue,
            flashcardCardOrder,
        );
    }

    private _setupClozeInputListeners(): void {
        this.clozeInputs = activeDocument.querySelectorAll(".cloze-input");

        this.clozeInputs.forEach((input) => {
            input.addEventListener("keydown", (e: KeyboardEvent) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    e.stopPropagation();
                    (input as HTMLElement).blur();
                    this.showAnswerHandler();
                }
            });
        });
    }
    private _evaluateClozeAnswers(): void {
        this.clozeAnswers = activeDocument.querySelectorAll(".cloze-answer");

        if (this.clozeInputs !== null && this.clozeAnswers.length === this.clozeInputs.length) {
            for (let i = 0; i < this.clozeAnswers.length; i++) {
                const clozeInput = this.clozeInputs[i];
                const clozeAnswer = this.clozeAnswers[i] as HTMLElement;

                const inputText = clozeInput.value.trim();
                const answerText = clozeAnswer.innerText.trim();

                clozeAnswer.empty();

                const answerElement = clozeAnswer.createSpan({
                    text: escapeHtml(inputText),
                    cls: "cloze-answer",
                });

                answerElement.setCssProps({
                    color: inputText === answerText ? "green" : "red",
                    "text-Decoration": inputText === answerText ? "none" : "line-through",
                });

                if (inputText !== answerText) {
                    const span = clozeAnswer.createSpan({
                        text: escapeHtml(answerText),
                        cls: "cloze-answer-wrong",
                    });
                    span.setCssProps({
                        color: "green",
                        "text-decoration": "none",
                    });
                }
            }
        }
    }

    public async drawBack(
        sessionData: SessionData,
        reviewMode: FlashcardReviewMode,
        settings: SRSettings,
        determineButtonSchedule: (response: ReviewResponse) => RepItemScheduleInfo | null,
    ) {
        this.setCustomHotKeyState(settings.useCustomHotkeys);
        this.cardState = sessionData.cardData.currentCardState;

        this.toolbar.setResetButtonDisabled(false);

        // Show answer text
        const hasBackContent = sessionData.cardData.currentCard.back.trim().length > 0;
        const wrapper: RenderMarkdownWrapper = new RenderMarkdownWrapper(
            this.app,
            this.plugin,
            sessionData.currentNote.filePath,
        );

        if (sessionData.currentQuestion.questionType !== CardType.Cloze) {
            await this.drawCardFrontContent(sessionData, settings);
            if (hasBackContent) {
                const hr: HTMLElement = activeDocument.createElement("hr");
                this.content.appendChild(hr);
                await wrapper.renderMarkdownWrapper(
                    sessionData.cardData.currentCard.back,
                    this.content,
                    sessionData.currentQuestion.questionText.textDirection,
                    // sessionData.cardData.currentCardState,
                );
            }
        } else {
            this.content.empty();
            this.drawCardContext(sessionData, settings, true);
            await wrapper.renderMarkdownWrapper(
                sessionData.cardData.currentCard.back,
                this.content,
                sessionData.currentQuestion.questionText.textDirection,
                // sessionData.cardData.currentCardState,
            );
        }

        // Evaluate cloze answers
        this._evaluateClozeAnswers();

        // Show response buttons
        this.response.showRatingButtons(
            reviewMode,
            settings.flashcardAgainText,
            settings.flashcardHardText,
            settings.flashcardGoodText,
            settings.flashcardEasyText,
            settings.showIntervalInReviewButtons,
            determineButtonSchedule,
        );
        // NEW: restore keyboard focus after cloze confirmation
        if (this.plugin.uiManager === null) throw new Error("UI manager not initialized!!!");
        this.plugin.uiManager.setSRViewInFocus(true);
        this.response.againButton.buttonEl.focus();
    }

    private _keydownHandler = (e: KeyboardEvent) => {
        if (!this.plugin.isInitialized) throw new Error("SR plugin or data not initialized!!!");
        if (this.plugin.uiManager === null) throw new Error("UI manager not initialized!!!");
        // Prevents any input, if the edit modal is open or if the view is not in focus
        if (
            this.plugin.dataManager.data.settings.useCustomHotkeys ||
            (activeDocument.activeElement !== null &&
                (activeDocument.activeElement.nodeName === "TEXTAREA" ||
                    activeDocument.activeElement.nodeName === "INPUT")) ||
            this.cardState === CardState.Closed ||
            !this.plugin.uiManager.getSRInFocusState() ||
            Platform.isMobile || // No keyboard events on mobile
            EmulatedPlatform().isMobile
        ) {
            return;
        }

        const consumeKeyEvent = () => {
            e.preventDefault();
            e.stopPropagation();
        };

        // "@" suspends the card, like in Anki. It is matched on the typed character rather than the physical key,
        // because its position differs between keyboard layouts (e.g. Shift+2 on US layouts, which must not be
        // treated as "Digit2" = Good)
        if (e.key === "@") {
            void this.suspendCardHandler();
            consumeKeyEvent();
            return;
        }

        if (
            this.cardState === CardState.Front &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            this.multipleChoiceOptionEntries.length > 0
        ) {
            const optionIdx = getMultipleChoiceOptionIndexFromKey(e.code);
            if (optionIdx !== null && optionIdx < this.multipleChoiceOptionEntries.length) {
                const entry = this.multipleChoiceOptionEntries[optionIdx];
                this.selectMultipleChoiceOption(entry.element, entry.originalIndex);
                consumeKeyEvent();
                return;
            }
        }

        switch (e.code) {
            case "KeyS":
                this.skipCardHandler();
                consumeKeyEvent();
                break;
            case "KeyJ":
                void this.jumpToCardHandler();
                consumeKeyEvent();
                break;
            case "Enter":
            case "NumpadEnter":
            case "Space":
                if (this.cardState === CardState.Front) {
                    this.showAnswerHandler();
                    consumeKeyEvent();
                } else if (this.cardState === CardState.Back) {
                    void this.processReviewHandler(ReviewResponse.Good);
                    consumeKeyEvent();
                }
                break;
            case "Numpad1":
            case "Digit1":
                if (this.cardState !== CardState.Back) {
                    break;
                }
                void this.processReviewHandler(ReviewResponse.Hard);
                consumeKeyEvent();
                break;
            case "Numpad2":
            case "Digit2":
                if (this.cardState !== CardState.Back) {
                    break;
                }
                void this.processReviewHandler(ReviewResponse.Good);
                consumeKeyEvent();
                break;
            case "Numpad3":
            case "Digit3":
                if (this.cardState !== CardState.Back) {
                    break;
                }
                void this.processReviewHandler(ReviewResponse.Easy);
                consumeKeyEvent();
                break;
            case "Numpad0":
            case "Digit0":
                if (this.cardState !== CardState.Back) {
                    break;
                }
                void this.processReviewHandler(ReviewResponse.Reset);
                consumeKeyEvent();
                break;
            default:
                break;
        }
    };
}

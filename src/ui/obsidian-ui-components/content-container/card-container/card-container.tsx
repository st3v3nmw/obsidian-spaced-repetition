import "src/ui/obsidian-ui-components/content-container/card-container/card-container.css";
import { App, Platform, setIcon } from "obsidian";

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
import { moment } from "src/utils/moment";
import EmulatedPlatform from "src/utils/platform-detector";
import { RenderMarkdownWrapper } from "src/utils/renderers";
import { TTSUtil } from "src/utils/tts";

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

    private currentSessionData: SessionData | null = null;
    private clozeInputs: NodeListOf<HTMLInputElement> | null = null;
    private clozeAnswers: NodeListOf<Element> | null = null;
    private selectedMultipleChoiceIndex: number | null = null;

    private processReviewHandler: (response: ReviewResponse) => Promise<void>;
    private skipCardHandler: () => void;
    private suspendCardHandler: () => Promise<void>;
    private showAnswerHandler: () => void;
    private jumpToCardHandler: () => Promise<void>;

    // Audio-first review state
    private audioReviewMode: boolean;
    private audioReviewHidden: boolean = false;
    private audioReviewGeneration: number = 0;
    private audioReviewOverlay: HTMLDivElement | null = null;
    private audioReviewStatusEl: HTMLDivElement | null = null;
    private audioReviewText: string = "";
    private audioReviewSettings: SRSettings | null = null;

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
        audioReviewMode: boolean = false,
    ) {
        // Init properties
        this.app = app;
        this.plugin = plugin;
        this.cardState = CardState.Closed;
        this.audioReviewMode = audioReviewMode;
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
            app,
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
            settings,
            () => this.currentSessionData?.cardData.currentCard?.front.trim() || "",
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
        this._resetAudioReview();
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
        this.currentSessionData = sessionData;
        this.selectedMultipleChoiceIndex = null;
        this.toolbar.setResetButtonDisabled(true);

        // Cancel any audio/overlay from the previous card before drawing the new front
        this._resetAudioReview();

        const frontText = sessionData.cardData.currentCard?.front.trim() || "";
        const cached = await TTSUtil.isCached(this.app, frontText, settings);
        this.toolbar.setTTSCached(cached);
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

        // In audio-first mode, hide the text and read the front aloud. The text is revealed
        // automatically once playback finishes (or immediately on user request).
        this._startAudioReview(frontText, settings);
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

    private async drawCardFrontContent(sessionData: SessionData, settings: SRSettings) {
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

        await wrapper.renderMarkdownWrapper(
            sessionData.cardData.currentCard.front.trimStart(),
            this.content,
            sessionData.currentQuestion.questionText.textDirection,
            // sessionData.cardData.currentCardState
        );
        // Set scroll position back to top
        this.content.scrollTop = 0;

        // Process multiple choice checkboxes
        const listItems = this.content.findAll("li.task-list-item");
        listItems.forEach((li, index) => {
            li.addClass("sr-multiple-choice-option");

            const checkbox = li.querySelector<HTMLInputElement>("input[type='checkbox']");
            if (checkbox) {
                if (this.cardState === CardState.Back) {
                    if (checkbox.checked) {
                        li.addClass("sr-multiple-choice-correct");
                    } else if (this.selectedMultipleChoiceIndex === index) {
                        li.addClass("sr-multiple-choice-wrong");
                    }
                }
            }

            if (this.cardState === CardState.Front) {
                li.addEventListener("click", (e: Event) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.selectedMultipleChoiceIndex = index;
                    li.addClass("sr-multiple-choice-selected");
                    this.showAnswerHandler();
                });
            }
        });
    }

    public drawPendingState(nextPendingDueUnix: number): void {
        this.toolbar.setResetButtonDisabled(true);
        this._resetAudioReview();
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

    // #region -> Audio review

    /**
     * Hides the card text and reads the front of the card aloud. The text stays hidden after
     * playback; the overlay offers "Review text" (reveal) and "Replay" actions.
     */
    private _startAudioReview(frontText: string, settings: SRSettings): void {
        if (!this.audioReviewMode) return;

        const speakText = TTSUtil.cleanTextForTTS(frontText);
        if (speakText.length === 0) return;

        // If the browser cannot synthesize speech, don't hide the card text pointlessly
        if (settings.ttsProvider === "browser" && !("speechSynthesis" in window)) return;

        this.audioReviewText = frontText;
        this.audioReviewSettings = settings;

        const generation = ++this.audioReviewGeneration;
        this._setAudioReviewHidden(true);
        this._playAudioReview(generation, settings);
    }

    /**
     * Plays (or replays) the current card front aloud. When playback finishes the card text
     * stays hidden: the user decides whether to review the text or replay via the overlay buttons.
     */
    private _playAudioReview(generation: number, settings: SRSettings): void {
        if (generation !== this.audioReviewGeneration) return;
        this._setAudioReviewStatus("Playing audio\u2026");

        void TTSUtil.speak(
            this.app,
            this.audioReviewText,
            settings,
            TTSUtil.detectLang(this.audioReviewText),
        )
            .then(() => {
                if (generation !== this.audioReviewGeneration) return;
                this._setAudioReviewStatus("Audio finished \u2014 review the text or replay");
            })
            .catch((e) => {
                console.error("Audio review playback failed:", e);
                if (generation !== this.audioReviewGeneration) return;
                this._setAudioReviewStatus("Playback failed \u2014 review the text or replay");
            });
    }

    /**
     * "Review text": stops any pending audio and reveals the hidden card text.
     */
    private _revealAudioReview(): void {
        if (!this.audioReviewHidden) return;
        // Invalidate any pending speak() completion callback
        this.audioReviewGeneration++;
        TTSUtil.stop();
        this._setAudioReviewHidden(false);
    }

    /**
     * "Replay": restarts the audio for the current card without revealing the text.
     */
    private _replayAudioReview(): void {
        if (this.audioReviewSettings === null) return;
        this._playAudioReview(this.audioReviewGeneration, this.audioReviewSettings);
    }

    private _resetAudioReview(): void {
        this.audioReviewGeneration++;
        this.audioReviewText = "";
        this.audioReviewSettings = null;
        TTSUtil.stop();
        this._setAudioReviewHidden(false);
    }

    private _ensureAudioOverlay(): HTMLDivElement {
        if (this.audioReviewOverlay !== null) return this.audioReviewOverlay;

        const overlay = this.scrollWrapper.createDiv({ cls: "sr-audio-review-overlay" });
        const icon = overlay.createDiv({ cls: "sr-audio-review-icon" });
        setIcon(icon, "volume-2");
        overlay.createDiv({
            cls: "sr-audio-review-title",
            text: "Audio review",
        });
        this.audioReviewStatusEl = overlay.createDiv({
            cls: "sr-audio-review-status",
            text: "",
        });
        const buttons = overlay.createDiv({ cls: "sr-audio-review-buttons" });

        const revealBtn = buttons.createEl("button", {
            cls: "sr-audio-review-reveal mod-cta",
            text: "Review text",
        });
        revealBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this._revealAudioReview();
        });

        const replayBtn = buttons.createEl("button", {
            cls: "sr-audio-review-replay",
            text: "Replay",
        });
        replayBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this._replayAudioReview();
        });

        this.audioReviewOverlay = overlay;
        return overlay;
    }

    private _setAudioReviewHidden(hidden: boolean): void {
        this.audioReviewHidden = hidden;
        if (hidden) {
            this._ensureAudioOverlay();
            this.view.addClass("sr-audio-review-active");
        } else {
            this.view.removeClass("sr-audio-review-active");
        }
    }

    private _setAudioReviewStatus(message: string): void {
        this.audioReviewStatusEl?.setText(message);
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

                const isCorrect = inputText === answerText;
                clozeAnswer.createSpan({
                    text: escapeHtml(inputText),
                    cls: [
                        "cloze-answer",
                        isCorrect ? "cloze-answer-correct" : "cloze-answer-incorrect",
                    ],
                });

                if (!isCorrect) {
                    clozeAnswer.createSpan({
                        text: escapeHtml(answerText),
                        cls: "cloze-answer-wrong",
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
        this.currentSessionData = sessionData;
        this.setCustomHotKeyState(settings.useCustomHotkeys);
        this.cardState = sessionData.cardData.currentCardState;

        // Answer is being shown: stop reading the front and reveal any hidden text
        this._resetAudioReview();

        this.toolbar.setResetButtonDisabled(false);

        // Show answer text
        if (sessionData.currentQuestion.questionType !== CardType.Cloze) {
            await this.drawCardFrontContent(sessionData, settings);
            const hr: HTMLElement = createEl("hr");
            this.content.appendChild(hr);
        } else {
            this.content.empty();
            this.drawCardContext(sessionData, settings, true);
        }

        const wrapper: RenderMarkdownWrapper = new RenderMarkdownWrapper(
            this.app,
            this.plugin,
            sessionData.currentNote.filePath,
        );
        await wrapper.renderMarkdownWrapper(
            sessionData.cardData.currentCard.back,
            this.content,
            sessionData.currentQuestion.questionText.textDirection,
            // sessionData.cardData.currentCardState,
        );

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
                    if (this.audioReviewHidden) {
                        // First press during audio review reveals the hidden question text
                        this._revealAudioReview();
                    } else {
                        this.showAnswerHandler();
                    }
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

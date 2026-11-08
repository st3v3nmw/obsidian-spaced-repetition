import "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar.css";
import { Platform } from "obsidian";

import { Deck } from "src/data/data-structures/deck/deck";
import { DeckStats } from "src/scheduling/flashcard-review-sequencer";
import DeckInfoComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/deck-info/deck-info";
import BackButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/back-button";
import CardMenuButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/card-menu-button";
import EditButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/edit-button";
import ResetButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/reset-button";
import SkipButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/skip-button";
import SuspendButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/suspend-button";
import UndoButtonComponent from "src/ui/obsidian-ui-components/content-container/card-container/toolbar/toolbar-buttons/undo-button";
import ModalCloseButtonComponent from "src/ui/obsidian-ui-components/content-container/modal-close-button";
import EmulatedPlatform from "src/utils/platform-detector";

export default class CardToolbarComponent {
    private toolbar: HTMLDivElement;
    private infoSection: DeckInfoComponent;
    private resetButton: ResetButtonComponent;
    private undoButton: UndoButtonComponent;
    private extendedMenuButton: CardMenuButtonComponent;
    private shortMenuButton: CardMenuButtonComponent;

    public constructor(
        parentEl: HTMLElement,
        showDeleteButton: boolean,
        deleteCurrentCard: () => void,
        backToDeckHandler: () => Promise<void>,
        editClickHandler: () => void,
        jumpToCurrentCard: () => Promise<void>,
        displayCurrentCardInfoNotice: () => void,
        skipCurrentCard: () => void,
        suspendCurrentCard: () => Promise<void>,
        onOpenResetModalClick: () => void,
        undoLastAction: () => Promise<void>,
        redoLastUndoneAction: () => Promise<void>,
        closeModal?: () => void,
    ) {
        // Build ui
        this.toolbar = parentEl.createDiv();
        this.toolbar.addClass("sr-card-toolbar");
        const isModal = closeModal !== undefined;

        new BackButtonComponent(this.toolbar, async () => await backToDeckHandler(), [
            (EmulatedPlatform().isPhone || Platform.isPhone) && isModal
                ? "mod-raised"
                : "clickable-icon",
        ]);

        const centerSpacer = this.toolbar.createDiv();
        centerSpacer.addClass("sr-flex-spacer");
        centerSpacer.addClass("sr-center-spacer");

        this.infoSection = new DeckInfoComponent(this.toolbar);

        this.toolbar.createDiv().addClass("sr-flex-spacer");

        this.undoButton = new UndoButtonComponent(
            this.toolbar,
            undoLastAction,
            EmulatedPlatform().isPhone || Platform.isPhone ? ["mod-raised"] : ["clickable-icon"],
        );
        this.undoButton.setAvailable(false);

        new EditButtonComponent(
            this.toolbar,
            editClickHandler,
            EmulatedPlatform().isPhone || Platform.isPhone ? ["mod-raised"] : ["clickable-icon"],
        );

        this.resetButton = new ResetButtonComponent(
            this.toolbar,
            onOpenResetModalClick,
            EmulatedPlatform().isPhone || Platform.isPhone ? ["mod-raised"] : ["clickable-icon"],
        );
        this.resetButton.setDisabled(true);

        new SkipButtonComponent(
            this.toolbar,
            () => skipCurrentCard(),
            EmulatedPlatform().isPhone || Platform.isPhone ? ["mod-raised"] : ["clickable-icon"],
        );

        new SuspendButtonComponent(
            this.toolbar,
            suspendCurrentCard,
            EmulatedPlatform().isPhone || Platform.isPhone ? ["mod-raised"] : ["clickable-icon"],
        );

        this.toolbar.createDiv("sr-divider");

        this.shortMenuButton = new CardMenuButtonComponent(
            this.toolbar,
            false, // isExtended = false
            showDeleteButton,
            isModal,
            this.resetButton.disabled,
            deleteCurrentCard,
            editClickHandler,
            jumpToCurrentCard,
            displayCurrentCardInfoNotice,
            skipCurrentCard,
            suspendCurrentCard,
            onOpenResetModalClick,
            undoLastAction,
            redoLastUndoneAction,
            closeModal,
            EmulatedPlatform().isPhone || Platform.isPhone
                ? ["mod-raised", "sr-short-menu-button"]
                : ["clickable-icon", "sr-short-menu-button"],
        );

        this.extendedMenuButton = new CardMenuButtonComponent(
            this.toolbar,
            true, // isExtended = true
            showDeleteButton,
            isModal,
            this.resetButton.disabled,
            deleteCurrentCard,
            editClickHandler,
            jumpToCurrentCard,
            displayCurrentCardInfoNotice,
            skipCurrentCard,
            suspendCurrentCard,
            onOpenResetModalClick,
            undoLastAction,
            redoLastUndoneAction,
            closeModal,
            EmulatedPlatform().isPhone || Platform.isPhone
                ? ["mod-raised", "sr-extended-menu-button"]
                : ["clickable-icon", "sr-extended-menu-button"],
        );

        // If we don't have a close modal, we don't need the close button
        if (closeModal === undefined) return;

        const closeButtonClasses = [
            EmulatedPlatform().isPhone || Platform.isPhone ? "mod-raised" : "clickable-icon",
        ];

        new ModalCloseButtonComponent(this.toolbar, closeModal, closeButtonClasses);
    }

    /**
     * Updates the deck info section
     * @param chosenDeck - The chosen deck
     * @param currentDeck - The current deck
     * @param chosenDeckStats - The stats of the chosen deck
     * @param currentDeckStats - The stats of the current deck
     * @param totalCardsInSession - The total number of cards in the session
     * @param totalDecksInSession - The total number of decks in the session
     * @param currentDeckTotalCardsInQueue - The total number of cards in the current deck
     * @param settings - The settings object
     */
    public updateInfo(
        chosenDeck: Deck,
        currentDeck: Deck,
        chosenDeckStats: DeckStats,
        currentDeckStats: DeckStats,
        totalCardsInSession: number,
        totalDecksInSession: number,
        currentDeckTotalCardsInQueue: number,
        flashcardCardOrder: string,
    ) {
        this.infoSection.updateInfo(
            chosenDeck.deckName,
            totalCardsInSession,
            totalCardsInSession - chosenDeckStats.cardsInQueueCount,
            totalDecksInSession,
            totalDecksInSession - chosenDeckStats.decksInQueueOfThisDeckCount,
            currentDeck.deckName,
            currentDeckTotalCardsInQueue,
            currentDeckTotalCardsInQueue - currentDeckStats.cardsInQueueOfThisDeckCount,
            flashcardCardOrder === "EveryCardRandomDeckAndCard" ||
                flashcardCardOrder === "DueFirstRandomDeckAndCard",
        );
    }

    /**
     * Sets the reset button disabled state
     * @param disabled - The disabled state
     */
    /**
     * Sets whether there is an action to undo / redo
     * @param canUndo - True if there is an action to undo
     * @param canRedo - True if there is an undone action to redo
     */
    public setUndoAvailable(canUndo: boolean, canRedo: boolean) {
        this.undoButton.setAvailable(canUndo);
        this.extendedMenuButton.setUndoAvailable(canUndo, canRedo);
        this.shortMenuButton.setUndoAvailable(canUndo, canRedo);
    }

    public setResetButtonDisabled(disabled: boolean) {
        this.resetButton.buttonEl.toggleClass("mod-disabled", disabled);
        this.extendedMenuButton.setResetButtonDisabled(disabled);
        this.shortMenuButton.setResetButtonDisabled(disabled);
    }
}

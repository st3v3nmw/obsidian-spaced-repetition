import "src/ui/obsidian-ui-components/item-views/review-queue-list-view.css";
import { ItemView, Menu, setIcon, TFile, WorkspaceLeaf } from "obsidian";

import { TICKS_PER_DAY } from "src/data/constants";
import { DataStore } from "src/data/data-store/base/data-store";
import { SRSettings } from "src/data/settings";
import { t } from "src/lang/helpers";
import SRPlugin from "src/main";
import { NextNoteReviewHandler } from "src/note/next-note-review-handler";
import { NoteReviewDeck } from "src/note/note-review-deck";
import { NoteReviewQueue } from "src/note/note-review-queue";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { ConfirmationModal } from "src/ui/obsidian-ui-components/modals/confirmation-modal";
import { formatDateWithMoment } from "src/utils/dates";

export const REVIEW_QUEUE_VIEW_TYPE = "review-queue-list-view";

type DueStatus = "DUE_OVER" | "DUE_TODAY" | "DUE_NONE";

export class ReviewQueueListView extends ItemView {
    private get noteReviewQueue(): NoteReviewQueue {
        return this.nextNoteReviewHandler.noteReviewQueue;
    }
    private settings: SRSettings;
    private nextNoteReviewHandler: NextNoteReviewHandler;
    private headerEl: HTMLElement | null = null;
    private treeEl: HTMLElement | null = null;
    private plugin: SRPlugin;

    constructor(
        leaf: WorkspaceLeaf,
        nextNoteReviewHandler: NextNoteReviewHandler,
        settings: SRSettings,
        plugin: SRPlugin,
    ) {
        super(leaf);

        this.nextNoteReviewHandler = nextNoteReviewHandler;
        this.settings = settings;
        this.plugin = plugin;

        if (this.settings.enableNoteReviewPaneOnStartup) {
            this.registerEvent(this.app.workspace.on("file-open", () => this.redraw()));
            this.registerEvent(this.app.vault.on("rename", () => this.redraw()));
        }
    }

    public getViewType(): string {
        return REVIEW_QUEUE_VIEW_TYPE;
    }

    public getDisplayText(): string {
        return t("NOTES_REVIEW_QUEUE");
    }

    public getIcon(): string {
        return "SpacedRepIcon";
    }

    protected onOpen(): Promise<void> {
        this.redraw();

        return Promise.resolve();
    }

    public onHeaderMenu(menu: Menu): void {
        menu.addItem((item) => {
            item.setTitle(t("CLOSE"))
                .setIcon("cross")
                .onClick(() => {
                    this.app.workspace.detachLeavesOfType(REVIEW_QUEUE_VIEW_TYPE);
                });
        });
    }

    public redraw(): void {
        this.contentEl.empty();
        this.contentEl.addClass("sr-note-review-page");

        this.headerEl = this.contentEl.createDiv("sr-note-review-header");
        const titleWrapper = this.headerEl.createDiv("sr-note-review-header-title-wrapper");

        const titleIcon = titleWrapper.createDiv("sr-note-review-header-title-icon");
        setIcon(titleIcon, "lucide-file-clock");

        titleWrapper.createDiv("sr-note-review-header-title").setText(t("OPEN_NOTE_FOR_REVIEW"));

        const subTitleWrapper = this.contentEl.createDiv("sr-note-review-header-subtitle-wrapper");
        subTitleWrapper
            .createDiv("sr-note-review-header-subtitle")
            .setText(
                !this.noteReviewQueue.reviewDecks || this.noteReviewQueue.reviewDecks.size === 0
                    ? t("NOTE_REVIEW_QUEUE_EMPTY_HINT")
                    : t("NOTE_REVIEW_QUEUE_HINT"),
            );

        this.treeEl = this.contentEl.createDiv("tree-item nav-folder mod-root");

        if (!this.noteReviewQueue.reviewDecks) return;
        this.createTree(this.treeEl);
    }

    private createTree(parentEl: HTMLElement) {
        const childrenEl: HTMLElement = parentEl.createDiv(
            "tree-item-children nav-folder-children",
        );

        for (const [deckKey, deck] of this.noteReviewQueue.reviewDecks) {
            const deckCollapsed = !deck.activeFolders.has(deck.deckName);

            this.createDeckTreeItem(childrenEl, deckKey, deck, deckCollapsed);
        }
    }

    private createDeckTreeItem(
        parentEl: HTMLElement,
        deckKey: string,
        deck: NoteReviewDeck,
        deckCollapsed: boolean,
    ) {
        const deckFolderEl: HTMLElement = this.createFolder(
            parentEl,
            deckKey,
            deckCollapsed,
            false,
            deck,
            {
                treeItem: ["sr-folder", "sr-folder--deck"],
            },
        ).getElementsByClassName("tree-item-children nav-folder-children")[0] as HTMLElement;

        if (deck.newNotes.length > 0) {
            this.createNewNotesFolder(deckFolderEl, deck, deckCollapsed);
        }
        if (deck.scheduledNotes.length > 0) {
            this.createScheduledNotesFolder(deckFolderEl, deck, deckCollapsed);
        }
    }

    private createNewNotesFolder(
        parentEl: HTMLElement,
        deck: NoteReviewDeck,
        deckCollapsed: boolean,
    ) {
        const activeFile: TFile | null = this.app.workspace.getActiveFile();
        const newNotesFolderEl: HTMLElement = this.createFolder(
            parentEl,
            t("NEW"),
            !deck.activeFolders.has(t("NEW")),
            deckCollapsed,
            deck,
            {
                treeItem: ["sr-folder", "sr-folder--schedule"],
            },
        );

        for (const newFile of deck.newNotes) {
            const fileIsOpen =
                activeFile !== undefined && activeFile !== null && newFile.path === activeFile.path;
            if (fileIsOpen) {
                deck.activeFolders.add(deck.deckName);
                deck.activeFolders.add(t("NEW"));
                this.changeFolderFolding(newNotesFolderEl);
                this.changeFolderFolding(parentEl);
            }
            this.createFile(
                newNotesFolderEl,
                newFile.tfile,
                fileIsOpen,
                !deck.activeFolders.has(t("NEW")),
                deck,
                {
                    treeItemSelf: ["sr-file", "sr-file--new"],
                },
            );
        }
    }

    private createScheduledNotesFolder(
        parentEl: HTMLElement,
        deck: NoteReviewDeck,
        deckCollapsed: boolean,
    ) {
        const activeFile: TFile | null = this.app.workspace.getActiveFile();
        const now: number = Date.now();
        let currUnix = -1;
        let scheduleFolderEl: HTMLElement | null = null,
            folderTitle = "";
        const maxDaysToRender: number = this.settings.maxNDaysNotesReviewQueue;

        for (const sNote of deck.scheduledNotes) {
            const nDays: number = Math.ceil((sNote.dueUnix - now) / TICKS_PER_DAY);

            if (sNote.dueUnix !== currUnix) {
                if (nDays > maxDaysToRender) {
                    break;
                }

                if (nDays === -1) {
                    folderTitle = t("YESTERDAY");
                } else if (nDays === 0) {
                    folderTitle = t("TODAY");
                } else if (nDays === 1) {
                    folderTitle = t("TOMORROW");
                } else {
                    folderTitle = formatDateWithMoment(
                        sNote.dueUnix,
                        this.settings.preferredDateFormatForNoteReviewQueue,
                    );
                }

                scheduleFolderEl = this.createFolder(
                    parentEl,
                    folderTitle,
                    !deck.activeFolders.has(folderTitle),
                    deckCollapsed,
                    deck,
                    { treeItem: ["sr-folder", "sr-folder--schedule"] },
                );
                currUnix = sNote.dueUnix;
            }

            const fileIsOpen = activeFile !== null && sNote.note.path === activeFile.path;

            if (fileIsOpen) {
                deck.activeFolders.add(deck.deckName);
                deck.activeFolders.add(folderTitle);
                if (scheduleFolderEl) this.changeFolderFolding(scheduleFolderEl);
                this.changeFolderFolding(parentEl);
            }

            if (scheduleFolderEl) {
                let fileDueStatusClassName;

                switch (this.getDueStatus(nDays)) {
                    case "DUE_TODAY":
                        fileDueStatusClassName = "sr-file--due-today";
                        break;
                    case "DUE_OVER":
                        fileDueStatusClassName = "sr-file--due-over";
                        break;
                    case "DUE_NONE":
                        fileDueStatusClassName = "sr-file--due-none";
                        break;
                }

                this.createFile(
                    scheduleFolderEl,
                    sNote.note.tfile,
                    fileIsOpen,
                    !deck.activeFolders.has(folderTitle),
                    deck,
                    {
                        treeItemSelf: ["sr-file", fileDueStatusClassName],
                    },
                );
            }
        }
    }

    private createFolder(
        parentEl: HTMLElement,
        folderTitle: string,
        collapsed: boolean,
        hidden: boolean,
        deck: NoteReviewDeck,
        classes?: {
            treeItem?: string[];
        },
    ): HTMLElement {
        const folderEl: HTMLDivElement = parentEl.createDiv("tree-item nav-folder");
        if (classes?.treeItem) {
            folderEl.classList.add(...classes.treeItem);
        }
        const folderTitleEl: HTMLDivElement = folderEl.createDiv("tree-item-self nav-folder-title");
        folderTitleEl.classList.add("is-clickable");
        const childrenEl: HTMLDivElement = folderEl.createDiv(
            "tree-item-children nav-folder-children",
        );
        const collapseIconEl: HTMLDivElement = folderTitleEl.createDiv(
            "tree-item-icon collapse-icon nav-folder-collapse-indicator",
        );
        setIcon(collapseIconEl, "chevron-down");

        folderTitleEl.createDiv("tree-item-inner nav-folder-title-content").setText(folderTitle);

        if (collapsed && !folderEl.hasClass("is-collapsed")) {
            folderEl.addClass("is-collapsed");
            collapseIconEl.addClass("is-collapsed");
        } else {
            folderEl.removeClass("is-collapsed");
            const collapseIconEl = folderEl.find("div.nav-folder-collapse-indicator");
            collapseIconEl.removeClass("is-collapsed");
        }

        folderEl.toggleClass("sr-is-hidden", hidden);

        folderTitleEl.onClickEvent(() => {
            this.changeFolderFolding(folderEl, !folderEl.hasClass("is-collapsed"));
            childrenEl.toggleClass("sr-is-hidden", folderEl.hasClass("is-collapsed"));

            if (!folderEl.hasClass("is-collapsed")) {
                deck.activeFolders.delete(folderTitle);
            } else {
                deck.activeFolders.add(folderTitle);
            }
        });

        return folderEl;
    }

    // Lets a collapsed folder show the due status of the notes inside it without a :has selector
    private markFoldersWithDueStatus(folderEl: HTMLElement, fileClasses: string[]): void {
        const folderClasses: Record<string, string> = {
            "sr-file--new": "sr-folder--has-new",
            "sr-file--due-today": "sr-folder--has-due-today",
            "sr-file--due-over": "sr-folder--has-due-over",
        };
        const folderClass = fileClasses.map((c) => folderClasses[c]).find((c) => c !== undefined);
        if (folderClass === undefined) return;

        for (let el: HTMLElement | null = folderEl; el !== null; el = el.parentElement) {
            if (el.hasClass("sr-folder")) el.addClass(folderClass);
        }
    }

    private createFile(
        folderEl: HTMLElement,
        file: TFile,
        fileElActive: boolean,
        hidden: boolean,
        deck: NoteReviewDeck,
        classes?: {
            treeItemSelf: string[];
        },
    ): void {
        const childrenEl: HTMLElement = folderEl.getElementsByClassName(
            "tree-item-children nav-folder-children",
        )[0] as HTMLElement;
        const navFileEl: HTMLElement = childrenEl.createDiv("nav-file");
        if (hidden) childrenEl.addClass("sr-is-hidden");

        const navFileTitle: HTMLElement = navFileEl.createDiv("tree-item-self nav-file-title");
        navFileTitle.addClass("is-clickable");

        if (fileElActive) {
            navFileTitle.addClass("is-active");
        }
        if (classes?.treeItemSelf) {
            navFileTitle.classList.add(...classes.treeItemSelf);
            this.markFoldersWithDueStatus(folderEl, classes.treeItemSelf);
        }
        const navFileTitleInner: HTMLElement = navFileTitle.createDiv(
            "tree-item-inner nav-file-title-content",
        );
        navFileTitleInner.setText(file.basename);
        navFileTitleInner.addEventListener(
            "click",
            (event: MouseEvent) => {
                event.preventDefault();
                void this.nextNoteReviewHandler.openNote(deck.deckName, file);
                return false;
            },
            false,
        );

        const navFileContextBtn: HTMLElement = navFileTitle.createDiv(
            "sr-review-context-btn clickable-icon",
        );
        setIcon(navFileContextBtn, "ellipsis-vertical");
        navFileContextBtn.addEventListener("click", (event: MouseEvent) => {
            event.preventDefault();
            const fileMenu: Menu = new Menu();
            fileMenu.addItem((item) => {
                item.setTitle(
                    t("REVIEW_DIFFICULTY_FILE_MENU", {
                        difficulty: this.plugin.dataManager.data.settings.flashcardEasyText,
                    }),
                )
                    .setIcon("SpacedRepIcon")
                    .onClick(() => {
                        void this.plugin.dataManager.saveNoteReviewResponse(
                            file,
                            ReviewResponse.Easy,
                        );
                    });
            });

            fileMenu.addItem((item) => {
                item.setTitle(
                    t("REVIEW_DIFFICULTY_FILE_MENU", {
                        difficulty: this.plugin.dataManager.data.settings.flashcardGoodText,
                    }),
                )
                    .setIcon("SpacedRepIcon")
                    .onClick(() => {
                        void this.plugin.dataManager.saveNoteReviewResponse(
                            file,
                            ReviewResponse.Good,
                        );
                    });
            });

            fileMenu.addItem((item) => {
                item.setTitle(
                    t("REVIEW_DIFFICULTY_FILE_MENU", {
                        difficulty: this.plugin.dataManager.data.settings.flashcardHardText,
                    }),
                )
                    .setIcon("SpacedRepIcon")
                    .onClick(() => {
                        void this.plugin.dataManager.saveNoteReviewResponse(
                            file,
                            ReviewResponse.Hard,
                        );
                    });
            });

            fileMenu.addSeparator();

            if (this.plugin.dataManager.data.settings.showDeleteButtonInFileMenu) {
                fileMenu.addItem((item) => {
                    item.setTitle(t("DELETE_NOTE_SCHEDULING_DATA_IN_NOTE"))
                        .setIcon("trash")
                        .setWarning(true)
                        .onClick(() => {
                            new ConfirmationModal(
                                this.plugin.app,
                                t("DELETE_NOTE_SCHEDULING_DATA_IN_NOTE"),
                                t("CONFIRM_NOTE_SCHEDULING_DATA_IN_NOTE_DELETION"),
                                t("NOTE_SCHEDULING_DATA_IN_NOTE_DELETION_IN_PROGRESS"),
                                async () => {
                                    await DataStore.instance.fileModifier.deleteNoteSchedulingDataInNote(
                                        file,
                                        this.plugin.dataManager.data.settings
                                            .deleteTagsOnSchedulingDataDeletion,
                                        this.plugin.dataManager.data.settings.tagsToReview,
                                    );
                                },
                            ).open();
                        });
                });
            }

            fileMenu.showAtPosition({
                x: event.pageX,
                y: event.pageY,
            });
            fileMenu.showAtMouseEvent(event);

            return false;
        });
    }

    private changeFolderFolding(folderEl: HTMLElement, collapsed = false): void {
        const childEl = folderEl.firstElementChild?.firstElementChild || null;
        if (collapsed && !folderEl.hasClass("is-collapsed")) {
            folderEl.addClass("is-collapsed");
            if (childEl) childEl.classList.add("is-collapsed");
        } else {
            folderEl.removeClass("is-collapsed");
            if (childEl) childEl.classList.remove("is-collapsed");
        }
    }

    private getDueStatus(nDays: number): DueStatus {
        return nDays < 0 ? "DUE_OVER" : nDays === 0 ? "DUE_TODAY" : "DUE_NONE";
    }
}

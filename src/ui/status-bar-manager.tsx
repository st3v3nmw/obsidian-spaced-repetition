import { t } from "src/lang/helpers";
import SRPlugin from "src/main";
import { FlashcardReviewMode } from "src/scheduling/flashcard-review-sequencer";
import CounterStatusBarItem from "src/ui/obsidian-ui-components/statusbar-items/counter-statusbar-item";

export type StatusBarItemPurpose = "card-review" | "note-review";
export const StatusBarItemTypesArray: ReadonlyArray<StatusBarItemPurpose> = [
    "card-review",
    "note-review",
];

export default class StatusBarManager {
    private statusBarItems: CounterStatusBarItem[];
    protected plugin: SRPlugin;

    constructor(plugin: SRPlugin) {
        this.plugin = plugin;
        this.statusBarItems = [];
    }

    setCount(count: number, showItems: boolean, statusBarItemType: StatusBarItemPurpose): void {
        const statusBarItem = this.statusBarItems.find(
            (statusBarItem) => statusBarItem.getStatusBarItemType() === statusBarItemType,
        );

        if (statusBarItem === undefined) return;

        statusBarItem.setCounter(count);
        if (showItems && count > 0) {
            statusBarItem.show();
        } else {
            statusBarItem.hide();
        }
    }

    async showStatusBarItems(
        showItems: boolean, // Overrides all other settings
        showCardStatusBarItem?: boolean,
        showNoteStatusBarItem?: boolean,
    ): Promise<void> {
        if (this.statusBarItems.length === 0) {
            await this.createStatusBarItems();
        }

        const showCardItem =
            showCardStatusBarItem === undefined ? showItems : showCardStatusBarItem;
        const showNoteItem =
            showNoteStatusBarItem === undefined ? showItems : showNoteStatusBarItem;

        for (const statusBarItem of this.statusBarItems) {
            if (showItems) {
                switch (statusBarItem.getStatusBarItemType()) {
                    case "card-review":
                        if (showItems && showCardItem) {
                            statusBarItem.show();
                        } else {
                            statusBarItem.hide();
                        }
                        break;
                    case "note-review":
                        if (showItems && showNoteItem) {
                            statusBarItem.show();
                        } else {
                            statusBarItem.hide();
                        }
                        break;
                    default:
                        statusBarItem.show();
                }
            } else {
                statusBarItem.hide();
            }
        }
    }

    async createStatusBarItems(): Promise<void> {
        if (this.statusBarItems.length > 0) return;

        for (const statusBarItemType of StatusBarItemTypesArray) {
            let statusBarItem = undefined;

            switch (statusBarItemType) {
                case "card-review":
                    statusBarItem = new CounterStatusBarItem(this.plugin, statusBarItemType, {
                        icon: "SpacedRepIcon",
                        show: false,
                        count: 0,
                        hideIcon: false,
                        text: " card(s) due",
                        tooltip: t("OPEN_DECK_FOR_REVIEW"),
                        tooltipPosition: "top",
                        onClick: async () => {
                            if (this.plugin.uiManager === null)
                                throw new Error("UI manager not initialized!!!");
                            await this.plugin.uiManager.openDeckContainer(
                                FlashcardReviewMode.Review,
                            );
                        },
                    });
                    break;
                case "note-review":
                    statusBarItem = new CounterStatusBarItem(this.plugin, statusBarItemType, {
                        icon: "lucide-file-clock",
                        show: false,
                        text: " note(s) due",
                        count: 0,
                        hideIcon: false,
                        tooltip: t("OPEN_NOTE_FOR_REVIEW"),
                        tooltipPosition: "top",
                        onClick: async () => {
                            if (
                                this.plugin.dataManager === null ||
                                this.plugin.dataManager.osrCore === null
                            )
                                throw new Error("SR plugin or OSR app core not initialized!!!");
                            if (this.plugin.nextNoteReviewHandler === null)
                                throw new Error("Next note review handler not initialized!!!");

                            if (!this.plugin.dataManager.syncLock) {
                                await this.plugin.dataManager.sync();
                                await this.plugin.nextNoteReviewHandler.reviewNextNoteModal();
                            }
                        },
                    });
                    break;
            }

            this.statusBarItems.push(statusBarItem);
        }
    }
}

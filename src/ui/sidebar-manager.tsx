import { App, WorkspaceLeaf } from "obsidian";

import { SettingsManager } from "src/data/settings-manager";
import SRPlugin from "src/main";
import {
    REVIEW_QUEUE_VIEW_TYPE,
    ReviewQueueListView,
} from "src/ui/obsidian-ui-components/item-views/review-queue-list-view";

export class SidebarManager {
    private plugin: SRPlugin;
    private settingsManager: SettingsManager;

    private get app(): App {
        return this.plugin.app;
    }

    constructor(plugin: SRPlugin, settingsManager: SettingsManager) {
        this.plugin = plugin;
        this.settingsManager = settingsManager;
    }

    redraw(): void {
        for (const leaf of this.app.workspace.getLeavesOfType(REVIEW_QUEUE_VIEW_TYPE)) {
            if (leaf.view instanceof ReviewQueueListView) {
                leaf.view.redraw();
            }
        }
    }

    private getActiveLeaf(type: string): WorkspaceLeaf | null {
        const leaves = this.app.workspace.getLeavesOfType(type);
        if (leaves.length === 0) {
            return this.app.workspace.getRightLeaf(false);
        }

        return leaves[0];
    }

    init(): void {
        this.plugin.registerView(REVIEW_QUEUE_VIEW_TYPE, (leaf) => {
            return new ReviewQueueListView(
                leaf,
                this.plugin.nextNoteReviewHandler,
                this.settingsManager.settings,
                this.plugin,
            );
        });
    }

    async activateReviewQueueViewPanel(): Promise<void> {
        if (this.settingsManager.settings.enableNoteReviewPaneOnStartup) {
            const activeLeaf = this.getActiveLeaf(REVIEW_QUEUE_VIEW_TYPE);
            if (!activeLeaf) return;

            await activeLeaf.setViewState({
                type: REVIEW_QUEUE_VIEW_TYPE,
                active: true,
            });
        }
    }

    async openReviewQueueView(): Promise<void> {
        const reviewQueueLeaf = this.getActiveLeaf(REVIEW_QUEUE_VIEW_TYPE);
        if (!reviewQueueLeaf) return;

        // Without an open queue this is a new, empty leaf
        if (reviewQueueLeaf.getViewState().type !== REVIEW_QUEUE_VIEW_TYPE) {
            await reviewQueueLeaf.setViewState({
                type: REVIEW_QUEUE_VIEW_TYPE,
                active: true,
            });
        }

        await this.app.workspace.revealLeaf(reviewQueueLeaf);
    }
}

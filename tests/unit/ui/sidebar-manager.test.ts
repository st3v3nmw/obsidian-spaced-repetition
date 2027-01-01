import { App, PluginManifest, ViewState, WorkspaceLeaf } from "obsidian";

import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";
import { SettingsManager } from "src/data/settings-manager";
import SRPlugin from "src/main";
import { NextNoteReviewHandler } from "src/note/next-note-review-handler";
import { NoteReviewQueue } from "src/note/note-review-queue";
import {
    REVIEW_QUEUE_VIEW_TYPE,
    ReviewQueueListView,
} from "src/ui/obsidian-ui-components/item-views/review-queue-list-view";
import { SidebarManager } from "src/ui/sidebar-manager";
import { UIManager } from "src/ui/ui-manager";

// Not needed here, and they load the whole UI
jest.mock("src/command-manager", () => ({}));
jest.mock("src/note/next-note-review-handler", () => ({}));
jest.mock("src/ui/ui-manager", () => ({}));

type ViewCreator = (leaf: WorkspaceLeaf) => ReviewQueueListView;

// Stand-in for a leaf of the right sidebar: it is empty until a view state is set
class FakeLeaf {
    app: App;
    view: ReviewQueueListView | null = null;
    setViewState = jest.fn(async (state: ViewState) => {
        this.state = state;
        this.view = this.workspace.createView(this as unknown as WorkspaceLeaf);
        await this.view["onOpen"]();
    });

    private state: ViewState = { type: "empty" };
    private workspace: FakeWorkspace;

    constructor(workspace: FakeWorkspace) {
        this.workspace = workspace;
        this.app = { workspace, vault: { on: jest.fn() } } as unknown as App;
    }

    getViewState(): ViewState {
        return this.state;
    }
}

class FakeWorkspace {
    leaves: FakeLeaf[] = [];
    hasRightSidebar = true;
    createView: ViewCreator = () => {
        throw new Error("View not registered");
    };

    on = jest.fn();
    getActiveFile = jest.fn((): null => null);
    getRightLeaf = jest.fn((): FakeLeaf | null => {
        if (!this.hasRightSidebar) return null;
        const leaf = new FakeLeaf(this);
        this.leaves.push(leaf);
        return leaf;
    });
    // What the revealed leaf showed at the time it was revealed
    revealed: string[] = [];
    revealLeaf = jest.fn(async (leaf: FakeLeaf) => {
        this.revealed.push(leaf.getViewState().type);
        return Promise.resolve();
    });

    getLeavesOfType(type: string): FakeLeaf[] {
        return this.leaves.filter((leaf) => leaf.getViewState().type === type);
    }
}

function setup(enableNoteReviewPaneOnStartup: boolean) {
    const workspace = new FakeWorkspace();
    const settings: SRSettings = { ...DEFAULT_SETTINGS, enableNoteReviewPaneOnStartup };
    const settingsManager = { settings } as unknown as SettingsManager;

    const plugin = new SRPlugin({ workspace } as unknown as App, {} as PluginManifest);
    plugin.registerView = (_type, creator) => {
        workspace.createView = creator as ViewCreator;
    };
    plugin["_nextNoteReviewHandler"] = {
        noteReviewQueue: new NoteReviewQueue(),
    } as unknown as NextNoteReviewHandler;
    plugin["_dataManager"] = { data: { settings } } as unknown as SRPlugin["dataManager"];

    const sidebarManager = new SidebarManager(plugin, settingsManager);
    plugin.uiManager = {
        sidebarManager,
        updateStatusBar: () => Promise.resolve(),
    } as unknown as UIManager;
    sidebarManager.init();

    return { workspace, plugin, sidebarManager };
}

describe("openReviewQueueView", () => {
    test("shows the queue when the pane was not opened on startup", async () => {
        const { workspace, sidebarManager } = setup(false);
        await sidebarManager.activateReviewQueueViewPanel();
        expect(workspace.leaves).toHaveLength(0);

        await sidebarManager.openReviewQueueView();

        expect(workspace.leaves).toHaveLength(1);
        expect(workspace.leaves[0].view).toBeInstanceOf(ReviewQueueListView);
        expect(workspace.leaves[0].view?.contentEl.textContent).not.toBe("");
        expect(workspace.revealed).toEqual([REVIEW_QUEUE_VIEW_TYPE]);
    });

    test.each([true, false])(
        "reveals the open pane instead of adding a second one (open on startup: %s)",
        async (openOnStartup) => {
            const { workspace, sidebarManager } = setup(openOnStartup);
            await sidebarManager.activateReviewQueueViewPanel();
            await sidebarManager.openReviewQueueView();
            await sidebarManager.openReviewQueueView();

            expect(workspace.leaves).toHaveLength(1);
            expect(workspace.leaves[0].setViewState).toHaveBeenCalledTimes(1);
            expect(workspace.revealLeaf).toHaveBeenCalledTimes(2);
        },
    );

    test("shows the queue again after the pane was closed", async () => {
        const { workspace, sidebarManager } = setup(true);
        await sidebarManager.activateReviewQueueViewPanel();
        workspace.leaves = [];

        await sidebarManager.openReviewQueueView();

        expect(workspace.leaves).toHaveLength(1);
        expect(workspace.revealed).toEqual([REVIEW_QUEUE_VIEW_TYPE]);
    });

    test("does nothing when there is no right sidebar", async () => {
        const { workspace, sidebarManager } = setup(false);
        workspace.hasRightSidebar = false;

        await sidebarManager.openReviewQueueView();

        expect(workspace.revealLeaf).not.toHaveBeenCalled();
    });
});

describe("updates of the open pane", () => {
    test.each([true, false])(
        "redraws when the review data changes (open on startup: %s)",
        async (openOnStartup) => {
            const { workspace, plugin, sidebarManager } = setup(openOnStartup);
            await sidebarManager.openReviewQueueView();
            const view = workspace.leaves[0].view;
            view.contentEl.replaceChildren();

            await plugin["onOsrVaultDataChanged"]();

            expect(view.contentEl.textContent).not.toBe("");
        },
    );

    test.each([true, false])(
        "listens for opened and renamed notes (open on startup: %s)",
        async (openOnStartup) => {
            const { workspace, sidebarManager } = setup(openOnStartup);
            await sidebarManager.openReviewQueueView();
            const leaf = workspace.leaves[0];

            expect(workspace.on).toHaveBeenCalledWith("file-open", expect.any(Function));
            // eslint-disable-next-line @typescript-eslint/unbound-method
            expect(leaf.app.vault.on).toHaveBeenCalledWith("rename", expect.any(Function));
        },
    );
});

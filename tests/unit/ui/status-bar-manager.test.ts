import { request } from "obsidian";

import { SettingsManager } from "src/data/settings-manager";
import SRPlugin from "src/main";
import StatusBarManager from "src/ui/status-bar-manager";

jest.mock("src/ui/obsidian-ui-components/statusbar-items/counter-statusbar-item", () => ({
    __esModule: true,
    default: class {
        text = "";
        shown = false;
        constructor(
            _: unknown,
            private type: string,
        ) {}
        getStatusBarItemType() {
            return this.type;
        }
        getText() {
            return this.text;
        }
        setText(text: string) {
            this.text = text;
        }
        setCounter() {}
        show() {
            this.shown = true;
        }
        hide() {
            this.shown = false;
        }
    },
}));
jest.mock("src/ui/obsidian-ui-components/statusbar-items/text-statusbar-item", () => ({
    __esModule: true,
    default: jest.requireMock(
        "src/ui/obsidian-ui-components/statusbar-items/counter-statusbar-item",
    ).default,
}));

const requestMock = request as unknown as jest.Mock;
const VERSION = "1.15.4";
const UPDATE_CHECK_TIMEOUT_MS = 10_000;

function setup() {
    const settings = {
        showStatusBar: true,
        showUpdateAvailableStatusBarItem: true,
    };
    const manager = new StatusBarManager(
        { manifest: { version: VERSION } } as SRPlugin,
        { settings } as unknown as SettingsManager,
    );
    const updateItem = () =>
        (manager as unknown as { statusBarItems: { getText(): string; shown: boolean }[] })
            .statusBarItems[2];
    return { manager, settings, updateItem };
}

const release = (tag: string) => JSON.stringify({ ["tag_name"]: tag });

describe("StatusBarManager update check", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        requestMock.mockReset();
        jest.spyOn(console, "warn").mockImplementation();
    });

    afterEach(() => {
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    test("never waits for a request that does not answer", async () => {
        requestMock.mockReturnValue(new Promise(() => {}));
        const { manager, updateItem } = setup();

        await manager.createStatusBarItems();
        await manager.showStatusBarItems(true, true, true, true);

        expect(updateItem().getText()).toBe("");
        await jest.advanceTimersByTimeAsync(UPDATE_CHECK_TIMEOUT_MS);
        expect(updateItem().getText()).toBe("");
        expect(console.warn).toHaveBeenCalled();
    });

    test("shows the update text and the item when a newer release exists", async () => {
        requestMock.mockResolvedValue(release("1.16.0"));
        const { manager, updateItem } = setup();

        await manager.createStatusBarItems();
        await jest.advanceTimersByTimeAsync(0);

        expect(updateItem().getText()).toBe("Spaced Repetition: new Update!");
        expect(updateItem().shown).toBe(true);
    });

    test("shows nothing when this is the newest release", async () => {
        requestMock.mockResolvedValue(release(VERSION));
        const { manager, updateItem } = setup();

        await manager.createStatusBarItems();
        await jest.advanceTimersByTimeAsync(0);

        expect(updateItem().getText()).toBe("");
        expect(updateItem().shown).toBe(false);
    });

    test("asks GitHub once however often the items are refreshed", async () => {
        requestMock.mockResolvedValue(release("1.16.0"));
        const { manager } = setup();

        await manager.createStatusBarItems();
        for (let i = 0; i < 3; i++) await manager.showStatusBarItems(true, true, true, true);
        await jest.advanceTimersByTimeAsync(0);

        expect(requestMock).toHaveBeenCalledTimes(1);
    });

    test("checks when the setting is turned on after startup", async () => {
        requestMock.mockResolvedValue(release("1.16.0"));
        const { manager, settings, updateItem } = setup();
        settings.showUpdateAvailableStatusBarItem = false;

        await manager.createStatusBarItems();
        expect(requestMock).not.toHaveBeenCalled();

        settings.showUpdateAvailableStatusBarItem = true;
        await manager.showStatusBarItems(true, true, true, true);
        await jest.advanceTimersByTimeAsync(0);

        expect(requestMock).toHaveBeenCalledTimes(1);
        expect(updateItem().getText()).toBe("Spaced Repetition: new Update!");
    });

    test("does not check while the update item is turned off", async () => {
        const { manager, settings } = setup();
        settings.showUpdateAvailableStatusBarItem = false;

        await manager.createStatusBarItems();
        await manager.showStatusBarItems(true, true, true, false);

        expect(requestMock).not.toHaveBeenCalled();
    });
});

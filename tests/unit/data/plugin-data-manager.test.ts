import { Notice } from "obsidian";

import { PluginDataManager } from "src/data/plugin-data-manager";
import SRPlugin from "src/main";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";

jest.mock("src/main", () => ({}));

const { FSRS, SM_2_OSR } = SRAlgorithmType;

/** Loads the data, and returns the desired retention that is used and the one that was saved, if any. */
async function load(data: unknown) {
    const saveData = jest.fn();
    const plugin = { loadData: async () => data, saveData } as unknown as SRPlugin;
    const manager = new PluginDataManager(plugin);
    await manager.loadData();
    return {
        used: manager.pluginData.settings.fsrsDesiredRetention,
        saved: saveData.mock.lastCall?.[0].settings.fsrsDesiredRetention,
    };
}

beforeEach(() => jest.mocked(Notice).mockClear());

test("An unsupported desired retention is replaced, and the user is told once", async () => {
    const settings = { algorithm: FSRS, fsrsDesiredRetention: 1 };
    expect(await load({ settings })).toEqual({ used: 0.9, saved: 0.9 });
    expect(jest.mocked(Notice).mock.calls).toEqual([
        [
            "FSRS doesn't support a desired retention of 1. It was set to 0.9, which you can change in the settings.",
            0,
        ],
    ]);
});

test.each([
    ["a supported value", { settings: { algorithm: FSRS, fsrsDesiredRetention: 0.85 } }, 0.85],
    ["another algorithm", { settings: { algorithm: SM_2_OSR, fsrsDesiredRetention: 1 } }, 0.9],
    ["settings from before FSRS", { settings: { algorithm: FSRS } }, 0.9],
    ["a new installation", null, 0.9],
])("Nothing is told or saved with %s", async (_, data, used) => {
    expect(await load(data)).toEqual({ used, saved: undefined });
    expect(Notice).not.toHaveBeenCalled();
});

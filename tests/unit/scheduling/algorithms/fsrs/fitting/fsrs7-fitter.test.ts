import { FSRS7_DEFAULT_WEIGHTS } from "ts-fsrs/models/fsrs-7";

import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";
import { HistoryEvent } from "src/history/history-events";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";
import { Fsrs7FitResult } from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import {
    Fsrs7Fitter,
    MIN_PREDICTIONS_TO_FIT,
} from "src/scheduling/algorithms/fsrs/fitting/fsrs7-fitter";
import { Fsrs7MemoryStates } from "src/scheduling/algorithms/fsrs/fitting/memory-states";

import { simulateLearner } from "../../../../../simulated-learner";
import { InMemoryHistoryStore } from "../../../../helpers/in-memory-history-store";

const LEARNER = simulateLearner({
    seed: 1,
    cards: 200,
    days: 120,
    end: Date.parse("2026-06-01T00:00:00Z"),
    forgetting: 1,
});
const NEW_WEIGHTS = FSRS7_DEFAULT_WEIGHTS.map((weight, i) => (i === 3 ? weight + 1 : weight));

// The first events of the history, with the given number of predictions
function eventsWithPredictions(count: number): HistoryEvent[] {
    const seen: Set<string> = new Set();
    let predictions = 0;
    const end = LEARNER.events.findIndex((event) => {
        if (seen.has(event.cardId)) predictions++;
        seen.add(event.cardId);
        return predictions === count;
    });
    if (end === -1) throw new Error(`The simulated history has less than ${count} predictions`);
    return LEARNER.events.slice(0, end + 1) as unknown as HistoryEvent[];
}

function setup(predictions: number, overrides: Partial<SRSettings> = {}) {
    const settings: SRSettings = {
        ...DEFAULT_SETTINGS,
        algorithm: SRAlgorithmType.FSRS,
        ...overrides,
    };
    const store = new InMemoryHistoryStore();
    store.events = eventsWithPredictions(predictions);
    const result: Fsrs7FitResult = {
        heldOutPredictions: 200,
        currentLogLoss: 0.5,
        fittedLogLoss: 0.4,
        weights: NEW_WEIGHTS,
    };
    const h = {
        settings,
        store,
        result,
        cardShown: false,
        // The weights in use when they were applied last, and the memory states
        applied: null as { weights: number[] | null; memoryStates: Fsrs7MemoryStates } | null,
        fit: jest.fn((): Promise<Fsrs7FitResult> => Promise.resolve(h.result)),
        save: jest.fn(() => Promise.resolve()),
        fitter: null as Fsrs7Fitter,
    };
    h.fitter = new Fsrs7Fitter({
        getSettings: () => settings,
        saveSettings: h.save,
        getStore: () => store,
        fit: h.fit,
        isCardShown: () => h.cardShown,
        applyWeights: (memoryStates) => {
            h.applied = { weights: settings.fsrs7Weights, memoryStates };
        },
    });
    return h;
}

test("Doesn't fit with too little history", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT - 1);
    await h.fitter.update();

    expect(h.fitter.predictionCount).toEqual(MIN_PREDICTIONS_TO_FIT - 1);
    expect(h.fit).not.toHaveBeenCalled();
    expect(() => h.fitter.fit()).toThrow("Fitting FSRS-7 needs 1000 predictions, there are 999");
    expect(h.settings.fsrs7Weights).toBeNull();
});

test("Fits by itself with enough history, and uses the better weights", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT);
    await h.fitter.update();
    const statesBefore = setup(MIN_PREDICTIONS_TO_FIT, { fsrs7AutoFit: false });
    await statesBefore.fitter.update();

    expect(h.fit).toHaveBeenCalledTimes(1);
    expect(h.settings.fsrs7Weights).toEqual(NEW_WEIGHTS);
    expect(h.settings.fsrs7LastFit).toMatchObject({ predictions: 1000, accepted: true });
    expect(h.save).toHaveBeenCalled();
    // The memory states belong to the new weights
    expect(h.applied.weights).toEqual(NEW_WEIGHTS);
    expect(h.applied.memoryStates).not.toEqual(statesBefore.applied.memoryStates);
});

test("Keeps the weights if the new ones are not better", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT);
    h.result = { ...h.result, fittedLogLoss: 0.6, weights: null };
    await h.fitter.update();

    expect(h.settings.fsrs7Weights).toBeNull();
    expect(h.settings.fsrs7LastFit).toMatchObject({ accepted: false, fittedLogLoss: 0.6 });
    expect(h.save).toHaveBeenCalled();
});

test("Fits again when there is 25% more history", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT);
    await h.fitter.update();
    await h.fitter.update();
    h.store.events = eventsWithPredictions(1249);
    await h.fitter.update();
    expect(h.fit).toHaveBeenCalledTimes(1);

    h.store.events = eventsWithPredictions(1250);
    await h.fitter.update();
    expect(h.fit).toHaveBeenCalledTimes(2);
    expect(h.fit).toHaveBeenLastCalledWith(
        expect.objectContaining({ currentWeights: NEW_WEIGHTS }),
    );
});

test("Doesn't fit by itself when that is off, or with SM-2", async () => {
    const off = setup(MIN_PREDICTIONS_TO_FIT, { fsrs7AutoFit: false });
    await off.fitter.update();
    expect(off.fit).not.toHaveBeenCalled();
    await off.fitter.fit();
    expect(off.settings.fsrs7Weights).toEqual(NEW_WEIGHTS);

    const sm2 = setup(MIN_PREDICTIONS_TO_FIT, { algorithm: SRAlgorithmType.SM_2_OSR });
    await sm2.fitter.update();
    expect(sm2.fit).not.toHaveBeenCalled();
});

test("Doesn't change the algorithm while a card is shown", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT);
    h.cardShown = true;
    await h.fitter.update();
    expect(h.settings.fsrs7Weights).toEqual(NEW_WEIGHTS);
    expect(h.applied).toBeNull();

    // Back in the deck list
    h.cardShown = false;
    await h.fitter.updateIfDue();
    expect(h.applied.weights).toEqual(NEW_WEIGHTS);
});

test("Reads the history once a day at most", async () => {
    jest.useFakeTimers({ now: Date.parse("2026-06-01T08:00:00Z") });
    const h = setup(10);
    const readAll = jest.spyOn(h.store, "readAll");
    await h.fitter.updateIfDue();
    await h.fitter.updateIfDue();
    jest.setSystemTime(Date.parse("2026-06-02T07:59:00Z"));
    await h.fitter.updateIfDue();
    expect(readAll).toHaveBeenCalledTimes(1);

    jest.setSystemTime(Date.parse("2026-06-02T08:00:00Z"));
    await h.fitter.updateIfDue();
    expect(readAll).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
});

test("A failed automatic fit is reported and not repeated", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT);
    h.fit.mockRejectedValue(new Error("no WebAssembly"));

    await expect(h.fitter.update()).rejects.toThrow("no WebAssembly");
    await h.fitter.update();
    expect(h.fit).toHaveBeenCalledTimes(1);
    expect(h.fitter.isFitting).toBe(false);
    expect(h.settings.fsrs7LastFit).toBeNull();
});

test("Goes back to the default weights", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT, { fsrs7Weights: NEW_WEIGHTS, fsrs7AutoFit: false });
    await h.fitter.update();
    await h.fitter.setWeights(null);

    expect(h.save).toHaveBeenCalled();
    expect(h.applied.weights).toBeNull();
});

test("Keeps the weights that the user entered while fitting", async () => {
    const h = setup(MIN_PREDICTIONS_TO_FIT, { fsrs7AutoFit: false });
    await h.fitter.update();
    const entered = FSRS7_DEFAULT_WEIGHTS.map((weight, i) => (i === 3 ? weight + 2 : weight));
    let finish: (result: Fsrs7FitResult) => void;
    h.fit.mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));

    const fitting = h.fitter.fit();
    await h.fitter.setWeights(entered);
    finish(h.result);
    expect(await fitting).toBeNull();
    expect(h.settings.fsrs7Weights).toEqual(entered);
    expect(h.settings.fsrs7LastFit).toBeNull();
    expect(h.applied.weights).toEqual(entered);

    // The next fit is compared to them
    expect(await h.fitter.fit()).toMatchObject({ accepted: true });
    expect(h.fit).toHaveBeenLastCalledWith(expect.objectContaining({ currentWeights: entered }));
    expect(h.settings.fsrs7Weights).toEqual(NEW_WEIGHTS);
});

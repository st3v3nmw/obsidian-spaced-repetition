/**
 * @jest-environment node
 */
import { instantiate } from "@open-spaced-repetition/binding-wasm32-wasip1/workerd";
import { FSRS7_DEFAULT_WEIGHTS } from "ts-fsrs/models/fsrs-7";

import { fitInWorker } from "src/scheduling/algorithms/fsrs/fitting/fit-in-worker";
import { fitFsrs7Weights } from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import type { FitRequest } from "src/scheduling/algorithms/fsrs/fitting/fit-worker";
import { optimizeWithBinding } from "src/scheduling/algorithms/fsrs/fitting/wasm-optimizer";

// Jest can't load the real worker and WebAssembly module. The end-to-end tests use them.
jest.mock("inline-worker:./fit-worker.ts", () => ({ __esModule: true, default: "worker code" }), {
    virtual: true,
});
jest.mock(
    "gzip:@open-spaced-repetition/binding-wasm32-wasip1/wasm",
    () => {
        const { gzipSync } = jest.requireActual<typeof import("zlib")>("zlib");
        // The smallest valid WebAssembly module: only its header
        return { __esModule: true, default: gzipSync(Buffer.from("\0asm\x01\0\0\0")) };
    },
    { virtual: true },
);
jest.mock("@open-spaced-repetition/binding-wasm32-wasip1/workerd", () => ({
    instantiate: jest.fn(),
}));
jest.mock("src/scheduling/algorithms/fsrs/fitting/fit-weights");
jest.mock("src/scheduling/algorithms/fsrs/fitting/wasm-optimizer");

const REQUEST: FitRequest = {
    sequences: [[{ ts: 0, grade: 3 }]],
    currentWeights: FSRS7_DEFAULT_WEIGHTS,
};

describe("Starting the worker", () => {
    let worker: {
        onmessage?: (event: { data: unknown }) => void;
        onerror?: (event: { message: string }) => void;
        postMessage: jest.Mock;
        terminate: jest.Mock;
    };
    let code: Promise<string>;
    const revokeObjectURL = jest.fn();

    beforeEach(() => {
        revokeObjectURL.mockClear();
        jest.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
            code = (blob as Blob).text();
            return "blob:worker";
        });
        jest.spyOn(URL, "revokeObjectURL").mockImplementation(revokeObjectURL);
        worker = { postMessage: jest.fn(), terminate: jest.fn() };
        globalThis.Worker = jest.fn(() => worker) as unknown as typeof Worker;
    });

    test("returns its result and stops it", async () => {
        const fitting = fitInWorker(REQUEST);
        expect(globalThis.Worker).toHaveBeenCalledWith("blob:worker");
        expect(await code).toEqual("worker code");
        expect(worker.postMessage).toHaveBeenCalledWith(REQUEST);
        expect(worker.terminate).not.toHaveBeenCalled();

        worker.onmessage({ data: "the result" });
        expect(await fitting).toEqual("the result");
        expect(worker.terminate).toHaveBeenCalledTimes(1);
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:worker");
    });

    test("passes on its error and stops it", async () => {
        const fitting = fitInWorker(REQUEST);
        worker.onerror({ message: "Out of memory" });
        await expect(fitting).rejects.toThrow("Fitting FSRS-7 failed: Out of memory");
        expect(worker.terminate).toHaveBeenCalledTimes(1);
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:worker");
    });
});

describe("Inside of the worker", () => {
    const self = {
        onmessage: null as (event: { data: FitRequest }) => void,
        postMessage: jest.fn(),
        setTimeout: jest.fn(),
    };

    beforeAll(async () => {
        Object.assign(globalThis, { self });
        await import("src/scheduling/algorithms/fsrs/fitting/fit-worker");
    });

    test("fits with the unpacked WebAssembly module", async () => {
        const binding = { computeParameters: jest.fn() };
        jest.mocked(instantiate).mockImplementation(async (module) => {
            expect(await module).toBeInstanceOf(WebAssembly.Module);
            return binding as unknown as Awaited<ReturnType<typeof instantiate>>;
        });
        jest.mocked(optimizeWithBinding).mockResolvedValue([1, 2, 3]);
        jest.mocked(fitFsrs7Weights).mockImplementation(
            async (sequences, _currentWeights, optimize) =>
                ({ weights: await optimize(sequences) }) as Awaited<
                    ReturnType<typeof fitFsrs7Weights>
                >,
        );

        const posted = new Promise((resolve) => self.postMessage.mockImplementation(resolve));
        self.onmessage({ data: REQUEST });
        expect(await posted).toEqual({ weights: [1, 2, 3] });
        expect(fitFsrs7Weights).toHaveBeenCalledWith(
            REQUEST.sequences,
            REQUEST.currentWeights,
            expect.any(Function),
        );
        expect(optimizeWithBinding).toHaveBeenCalledWith(binding, REQUEST.sequences);
    });

    test("throws errors where the worker reports them", async () => {
        jest.mocked(instantiate).mockRejectedValue(new Error("Broken module"));
        const thrown = new Promise<() => void>((resolve) =>
            self.setTimeout.mockImplementation(resolve),
        );
        self.onmessage({ data: REQUEST });
        expect(await thrown).toThrow("Broken module");
    });
});

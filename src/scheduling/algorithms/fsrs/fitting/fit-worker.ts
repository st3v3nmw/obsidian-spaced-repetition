import { instantiate } from "@open-spaced-repetition/binding-wasm32-wasip1/workerd";
import compressedWasm from "gzip:@open-spaced-repetition/binding-wasm32-wasip1/wasm";

import { fitFsrs7Weights } from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import { LoggedReview } from "src/scheduling/algorithms/fsrs/fitting/review-log";
import { optimizeWithBinding } from "src/scheduling/algorithms/fsrs/fitting/wasm-optimizer";

export interface FitRequest {
    sequences: LoggedReview[][];
    currentWeights: readonly number[];
}

// Runs in a web worker, see fit-in-worker.ts
async function fit({ sequences, currentWeights }: FitRequest): Promise<void> {
    const wasm: ArrayBuffer = await new Response(
        new Blob([compressedWasm]).stream().pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
    const binding = await instantiate(WebAssembly.compile(wasm));
    const result = await fitFsrs7Weights(sequences, currentWeights, (reviews) =>
        optimizeWithBinding(binding, reviews),
    );
    self.postMessage(result);
}

self.onmessage = (event: MessageEvent<FitRequest>) => {
    fit(event.data).catch((error: unknown) => {
        // Errors in promises don't reach the "error" event of the worker, those in timers do
        self.setTimeout(() => {
            throw error;
        });
    });
};

import workerSource from "inline-worker:./fit-worker.ts";

import { Fsrs7FitResult } from "src/scheduling/algorithms/fsrs/fitting/fit-weights";
import type { FitRequest } from "src/scheduling/algorithms/fsrs/fitting/fit-worker";

/**
 * Fits the FSRS-7 weights in a web worker, as it takes seconds and would freeze Obsidian. Everything runs on the device.
 */
export function fitInWorker(request: FitRequest): Promise<Fsrs7FitResult> {
    const url: string = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
    const worker = new Worker(url);
    return new Promise<Fsrs7FitResult>((resolve, reject) => {
        worker.onmessage = (event: MessageEvent<Fsrs7FitResult>) => resolve(event.data);
        worker.onerror = (event) => reject(new Error(`Fitting FSRS-7 failed: ${event.message}`));
        worker.postMessage(request);
    }).finally(() => {
        worker.terminate();
        URL.revokeObjectURL(url);
    });
}

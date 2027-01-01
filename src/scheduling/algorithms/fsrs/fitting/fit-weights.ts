import { clipFSRS7Parameters, FSRS7Model } from "ts-fsrs/models/fsrs-7";

import { replayReviews } from "src/scheduling/algorithms/fsrs/fitting/memory-states";
import {
    countPredictions,
    elapsedDays,
    LoggedReview,
} from "src/scheduling/algorithms/fsrs/fitting/review-log";

// New weights are tested with this share of the predictions, the newest ones
const HELD_OUT_SHARE = 0.2;
const WEIGHT_DECIMAL_PLACES = 4;
// A prediction of exactly 0 or 1 would make a single wrong one infinitely bad
const MIN_PROBABILITY = 1e-6;

/**
 * Calculates the FSRS-7 weights that fit best to the reviews.
 */
export type Fsrs7Optimizer = (sequences: LoggedReview[][]) => Promise<number[]>;

export interface Fsrs7FitResult {
    heldOutPredictions: number;
    // How far the predictions for the held-out reviews are off (log loss, lower is better)
    currentLogLoss: number;
    fittedLogLoss: number;
    // The new weights, fitted to all reviews. null if fitting doesn't improve the predictions.
    weights: number[] | null;
}

/**
 * The log loss of the recall predictions for all reviews from the given time on (lower is better).
 */
export function predictionLogLoss(
    sequences: LoggedReview[][],
    weights: readonly number[],
    fromTs: number,
): number {
    const model = FSRS7Model.create({ config: { weights: [...weights] } });
    let sum: number = 0;
    let count: number = 0;
    for (const reviews of sequences) {
        const states = replayReviews(model, reviews);
        for (let i = 1; i < reviews.length; i++) {
            if (reviews[i].ts < fromTs) continue;
            const predicted: number = model.forgettingCurve(
                states[i - 1],
                elapsedDays(reviews[i - 1], reviews[i]),
            );
            const recall: number = Math.min(
                1 - MIN_PROBABILITY,
                Math.max(MIN_PROBABILITY, predicted),
            );
            sum -= Math.log(reviews[i].grade === 1 ? 1 - recall : recall);
            count++;
        }
    }
    if (count === 0) throw new Error("There are no predictions to calculate the log loss of");
    return sum / count;
}

function roundWeights(weights: number[]): number[] {
    return clipFSRS7Parameters(
        weights.map((weight) => Number(weight.toFixed(WEIGHT_DECIMAL_PLACES))),
    );
}

/**
 * Fits the FSRS-7 weights to the reviews, if that makes the predictions better.
 *
 * Whether it does is tested with reviews the weights don't know: they are fitted to the older reviews, and have to
 * predict the newest ones better than the current weights. Only then they are fitted again, to all reviews.
 */
export async function fitFsrs7Weights(
    sequences: LoggedReview[][],
    currentWeights: readonly number[],
    optimize: Fsrs7Optimizer,
): Promise<Fsrs7FitResult> {
    const predictedAt: number[] = sequences
        .flatMap((reviews) => reviews.slice(1).map((review) => review.ts))
        .sort((a, b) => a - b);
    const heldOutFrom: number = predictedAt[Math.floor(predictedAt.length * (1 - HELD_OUT_SHARE))];
    const olderReviews: LoggedReview[][] = sequences.map((reviews) =>
        reviews.filter((review) => review.ts < heldOutFrom),
    );

    const currentLogLoss: number = predictionLogLoss(sequences, currentWeights, heldOutFrom);
    const fittedLogLoss: number = predictionLogLoss(
        sequences,
        roundWeights(await optimize(olderReviews)),
        heldOutFrom,
    );
    return {
        heldOutPredictions:
            countPredictions(sequences.map((reviews) => ({ reviews }))) -
            countPredictions(olderReviews.map((reviews) => ({ reviews }))),
        currentLogLoss,
        fittedLogLoss,
        weights: fittedLogLoss < currentLogLoss ? roundWeights(await optimize(sequences)) : null,
    };
}

import type { WasiBinding } from "@open-spaced-repetition/binding-wasm32-wasip1/workerd";

import { elapsedDays, LoggedReview } from "src/scheduling/algorithms/fsrs/fitting/review-log";

/**
 * Runs the official FSRS optimizer (fsrs-rs, compiled to WebAssembly). It blocks the current thread for seconds.
 */
export async function optimizeWithBinding(
    binding: Pick<WasiBinding, "computeParameters" | "FSRSBindingItem" | "FSRSBindingReview">,
    sequences: LoggedReview[][],
): Promise<number[]> {
    // One item per prediction: the review to predict and all reviews of the card before it
    const items = sequences.flatMap((reviews, cardId) => {
        const bindingReviews = reviews.map(
            (review, i) =>
                new binding.FSRSBindingReview(
                    review.grade,
                    i === 0 ? 0 : elapsedDays(reviews[i - 1], review),
                ),
        );
        return reviews.slice(1).map((review, i) => ({
            ts: review.ts,
            cardId,
            item: new binding.FSRSBindingItem(bindingReviews.slice(0, i + 2)),
        }));
    });
    // The optimizer expects them in the order of the reviews
    items.sort((a, b) => a.ts - b.ts);

    return binding.computeParameters(
        items.map(({ item }) => item),
        {
            modelVersion: "FSRS-7",
            enableShortTerm: true,
            cardIds: items.map(({ cardId }) => cardId),
        },
    );
}

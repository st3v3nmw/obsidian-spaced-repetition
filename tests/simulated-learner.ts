import { dateChrono, defineScheduler, type Grade } from "ts-fsrs";
import {
    schedulerDesiredRetentionMiddleware,
    schedulerLearningStepsMiddleware,
    schedulerMaximumIntervalMiddleware,
    schedulerMonotonicIntervalMiddleware,
    schedulerScheduledDaysMiddleware,
    schedulerStatsMiddleware,
} from "ts-fsrs/middlewares";
import { FSRS7_DEFAULT_WEIGHTS, FSRS7Model } from "ts-fsrs/models/fsrs-7";

// Used by the unit tests and the end-to-end tests, so it must not import from src/, which needs Obsidian

const DAY_MS = 24 * 60 * 60 * 1000;
const RESPONSES = { 1: "again", 2: "hard", 3: "good", 4: "easy" } as const;

const definition = defineScheduler({ model: FSRS7Model, chrono: dateChrono }).use(
    schedulerDesiredRetentionMiddleware,
    schedulerStatsMiddleware,
    schedulerScheduledDaysMiddleware,
    schedulerLearningStepsMiddleware,
    schedulerMaximumIntervalMiddleware,
    schedulerMonotonicIntervalMiddleware,
);

export interface SimulatedLearnerOptions {
    seed: number;
    cards: number;
    // The history covers this many days before `end`
    days: number;
    end: number;
    // How many times faster than FSRS-7 expects the learner forgets
    forgetting: number;
}

export interface SimulatedCard {
    id: string;
    // The scheduling comment without the brackets, e.g. "!fsrs7,...,id=sim0"
    comment: string;
}

function createRandom(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Simulates a learner who reviews cards when they are due, scheduled by FSRS-7 with the default weights.
 *
 * @returns The events of the usage history (sorted by time), and the cards as they are in the notes afterwards.
 */
export function simulateLearner(options: SimulatedLearnerOptions) {
    const random = createRandom(options.seed);
    const model = FSRS7Model.create({ config: { weights: [...FSRS7_DEFAULT_WEIGHTS] } });
    const scheduler = definition.create({
        config: {
            weights: FSRS7_DEFAULT_WEIGHTS,
            fractionalDays: true,
            enableShortTerm: true,
            desiredRetention: 0.9,
            learningSteps: ["1m", "10m"],
            relearningSteps: ["10m"],
            maximumInterval: 36525,
            clearStatsOnForget: false,
        },
    });

    const events = [];
    const cards: SimulatedCard[] = [];
    for (let i = 0; i < options.cards; i++) {
        const cardId = `sim${i}`;
        let ts = Math.round(options.end - options.days * DAY_MS * random());
        let card = scheduler.newCard({ now: new Date(ts) });
        let scheduleBefore = null;
        let comment = "";
        while (ts < options.end) {
            const recall =
                card.lastReviewAt === null
                    ? 0.6
                    : model.forgettingCurve(
                          card,
                          (options.forgetting * (ts - card.lastReviewAt.getTime())) / DAY_MS,
                      );
            const isRecalled = random() < recall;
            const grade: Grade = !isRecalled ? 1 : random() < 0.1 ? 2 : random() < 0.9 ? 3 : 4;
            card = scheduler.review({ card, grade, now: new Date(ts) }).card;

            const data = {
                dueDate: card.dueAt.toISOString(),
                interval: Number(card.scheduledDays.toFixed(8)),
                stability: card.stability,
                stabilityFast: card.stabilityFast,
                difficulty: card.difficulty,
                state: card.state,
                reps: card.reps,
                lapses: card.lapses,
                learningSteps: card.learningStep,
                lastReview: new Date(ts).toISOString(),
            };
            const scheduleAfter = { algorithm: "FSRS-7", scheduleData: data };
            events.push({
                v: 1,
                id: `${cardId}r${ts}`,
                // Recorded a moment after the review
                ts: ts + 20,
                at: new Date(ts + 20).toISOString(),
                device: "simulated",
                sessionId: null as string | null,
                type: "card_reviewed",
                cardId,
                notePath: "Simulated.md",
                cardIdx: 0,
                deck: "flashcards/simulated",
                mode: "review",
                response: RESPONSES[grade],
                isNew: scheduleBefore === null,
                scheduleBefore,
                scheduleAfter,
                msSinceCardShown: 5000,
                msSinceAnswerShown: 2000,
            });
            scheduleBefore = scheduleAfter;
            comment = `!fsrs7,${Object.values(data).join(",")},id=${cardId}`;

            const delay = random() * (card.scheduledDays < 0.5 ? 10 * 60 * 1000 : 0.6 * DAY_MS);
            ts = Math.round(card.dueAt.getTime() + delay);
        }
        cards.push({ id: cardId, comment });
    }
    events.sort((a, b) => a.ts - b.ts);
    return { events, cards };
}

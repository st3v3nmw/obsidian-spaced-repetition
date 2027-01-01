import { TICKS_PER_DAY } from "src/data/constants";
import { SRSettings } from "src/data/settings";
import { t } from "src/lang/helpers";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { DueDateHistogram } from "src/scheduling/due-date-histogram";

// Note that if dueDateHistogram is provided, then it is just used to assist with fuzzing.
// (Unlike earlier versions, it is not updated based on the calculated schedule. The
// caller needs to do that if needed.

export function osrSchedule(
    response: ReviewResponse,
    originalInterval: number,
    ease: number,
    delayedBeforeReview: number,
    settings: SRSettings,
    dueDateHistogram?: DueDateHistogram,
): Record<string, number> {
    const delayedBeforeReviewDays = Math.max(0, Math.floor(delayedBeforeReview / TICKS_PER_DAY));
    // We need to ensure that interval is at least 1, otherwise the interval calculations will be off
    // It could be 0, if the user has clicked the "Again" button
    let interval: number = Math.max(1, originalInterval);

    if (response === ReviewResponse.Easy) {
        ease += 20;
        interval = ((interval + delayedBeforeReviewDays) * ease) / 100;
        interval *= settings.easyBonus;
    } else if (response === ReviewResponse.Good) {
        interval = ((interval + delayedBeforeReviewDays / 2) * ease) / 100;
    } else if (response === ReviewResponse.Hard) {
        ease = Math.max(130, ease - 20);
        interval = Math.max(
            1,
            (interval + delayedBeforeReviewDays / 4) * settings.lapsesIntervalChange,
        );
    } else if (response === ReviewResponse.Again) {
        ease = Math.max(130, ease - 20);
        interval = 0;
    }

    // replaces random fuzz with load balancing over the fuzz interval
    if (settings.loadBalance && dueDateHistogram !== undefined) {
        interval = Math.round(interval);
        // keep Good growing, rounding would otherwise turn e.g. 1 * 1.3 back into 1
        if (response === ReviewResponse.Good) {
            interval = Math.max(interval, Math.floor(Math.max(1, originalInterval)) + 1);
        }
        // disable fuzzing for small intervals
        if (interval > 7) {
            let fuzz: number;
            // 3 day window: day - 1 <= x <= day + 1
            if (interval <= 21) fuzz = 1;
            // up to a week window: day - 3 <= x <= day + 3
            else if (interval <= 180) fuzz = Math.min(3, Math.floor(interval * 0.05));
            // up to a 2 weeks window: day - 7 <= x <= day + 7
            else fuzz = Math.min(7, Math.floor(interval * 0.025));

            interval = dueDateHistogram.findLeastUsedIntervalOverRange(interval, fuzz);
        }
    }

    interval = Math.min(interval, settings.maximumInterval);
    interval = Math.round(interval * 10) / 10;

    return { interval, ease };
}

export function textInterval(interval: number | null | undefined, isMobile: boolean): string {
    if (interval === null || interval === undefined) {
        return t("NEW");
    }

    const m: number = Math.round(interval / 3.04375) / 10,
        y: number = Math.round(interval / 36.525) / 10;

    if (isMobile) {
        if (m < 1.0) return t("DAYS_STR_IVL_MOBILE", { interval });
        else if (y < 1.0) return t("MONTHS_STR_IVL_MOBILE", { interval: m });
        else return t("YEARS_STR_IVL_MOBILE", { interval: y });
    } else {
        if (m < 1.0) return t("DAYS_STR_IVL", { interval });
        else if (y < 1.0) return t("MONTHS_STR_IVL", { interval: m });
        else return t("YEARS_STR_IVL", { interval: y });
    }
}

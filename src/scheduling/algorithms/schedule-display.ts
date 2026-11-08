import { RepItemScheduleInfo } from "src/scheduling/algorithms/base/rep-item-schedule-info";
import { textInterval } from "src/scheduling/algorithms/osr/note-scheduling";
import { globalDateProvider } from "src/utils/dates";
import { moment } from "src/utils/moment";

export function formatScheduleInterval(
    schedule: RepItemScheduleInfo | null | undefined,
    isMobile: boolean,
): string {
    if (!schedule) {
        return textInterval(null, isMobile);
    }
    if (schedule.interval >= 1 || !schedule.dueDate) {
        // FSRS-7 intervals are fractional days, they are shown in whole days
        return textInterval(Math.round(schedule.interval), isMobile);
    }

    const diffMs = Math.max(0, schedule.dueDateAsUnix - globalDateProvider.now.valueOf());
    const totalMinutes = Math.max(1, Math.ceil(diffMs / (60 * 1000)));
    if (totalMinutes < 60) {
        return isMobile ? `${totalMinutes}m` : `${totalMinutes} min`;
    }

    const totalHours = Math.max(1, Math.ceil(totalMinutes / 60));
    return isMobile ? `${totalHours}h` : `${totalHours} hr`;
}

export function formatPendingDueTime(dueUnix: number): string {
    return moment(dueUnix).format("HH:mm:ss");
}

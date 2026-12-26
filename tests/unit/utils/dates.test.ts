import moment from "moment";

import {
    formatDate,
    formatDateWithMoment,
    globalDateProvider,
    IDayBoundary,
} from "src/utils/dates";

describe("Format date", () => {
    test("Different input overloads", () => {
        expect(formatDate(new Date(2023, 0, 1))).toBe("2023-01-01");
        expect(formatDate(2023, 1, 1)).toBe("2023-01-01");
        expect(formatDate(1672531200000)).toBe("2023-01-01");
    });

    test("applies a custom format to all overloads", () => {
        const leapDay = new Date(2024, 1, 29, 12);
        const format = "DD/MM/YYYY";
        expect(formatDate(leapDay, format)).toBe("29/02/2024");
        expect(formatDate(leapDay.getTime(), format)).toBe("29/02/2024");
        expect(formatDate(2024, 2, 29, format)).toBe("29/02/2024");
    });

    test("handles a leap year date", () => {
        expect(formatDate(2020, 2, 29)).toBe("2020-02-29");
    });
});

describe("Format date with moment", () => {
    test("Different input overloads", () => {
        expect(formatDateWithMoment(1672531200000, "YYYY-MM-DD")).toBe("2023-01-01");
    });
});

describe("LiveDateProvider", () => {
    test("now", () => {
        expect(globalDateProvider.now.year()).toBe(moment().year());
        expect(globalDateProvider.now.month()).toBe(moment().month());
        expect(globalDateProvider.now.week()).toBe(moment().week());
        expect(globalDateProvider.now.date()).toBe(moment().date());
    });

    test("today & dateBoundary", () => {
        expect(globalDateProvider.today.year()).toBe(moment().year());
        expect(globalDateProvider.today.month()).toBe(moment().month());
        expect(globalDateProvider.today.week()).toBe(moment().week());
        expect(globalDateProvider.today.date()).toBe(moment().date());
        expect(globalDateProvider.getDayBoundary()).toBe(null);

        let dayBoundary: IDayBoundary = { hour: 0, minute: 0, second: 0 };
        globalDateProvider.setDayBoundary(dayBoundary);
        expect(globalDateProvider.getDayBoundary()).toEqual(dayBoundary);

        expect(globalDateProvider.today.year()).toBe(moment().year());
        expect(globalDateProvider.today.month()).toBe(moment().month());
        expect(globalDateProvider.today.week()).toBe(moment().week());
        expect(globalDateProvider.today.date()).toBe(moment().date());

        dayBoundary = { hour: 23, minute: 0, second: 0 };
        globalDateProvider.setDayBoundary(dayBoundary);

        expect(globalDateProvider.getDayBoundary()).toEqual(dayBoundary);
        expect(globalDateProvider.today.year()).toBe(moment().year());
        expect(globalDateProvider.today.month()).toBe(moment().month());
        expect(globalDateProvider.today.week()).toBe(moment().week());
    });

    describe("a start of day with a zero part", () => {
        afterEach(() => {
            jest.useRealTimers();
            globalDateProvider.setDayBoundary(null);
        });

        const todayAt = (hour: number, boundary: IDayBoundary) => {
            jest.useFakeTimers().setSystemTime(new Date(2026, 5, 15, hour));
            globalDateProvider.setDayBoundary(boundary);
            return globalDateProvider.today.format("YYYY-MM-DD");
        };

        test.each([
            ["04:00:00", { hour: 4, minute: 0, second: 0 }],
            ["06:30:00", { hour: 6, minute: 30, second: 0 }],
            ["23:00:15", { hour: 23, minute: 0, second: 15 }],
        ])("%s counts a time before it as the day before", (_, boundary) => {
            expect(todayAt(boundary.hour - 1, boundary)).toBe("2026-06-14");
        });

        test("04:00:00 counts a time after it as the same day", () => {
            expect(todayAt(5, { hour: 4, minute: 0, second: 0 })).toBe("2026-06-15");
        });

        test("midnight never moves the day", () => {
            expect(todayAt(0, { hour: 0, minute: 0, second: 0 })).toBe("2026-06-15");
        });
    });
});

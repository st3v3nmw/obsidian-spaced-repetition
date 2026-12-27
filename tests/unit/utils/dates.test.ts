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

    describe("today & dateBoundary", () => {
        afterEach(() => {
            jest.useRealTimers();
            globalDateProvider.setDayBoundary(null);
        });

        // A Sunday, the first of the month and of the year, so that yesterday
        // falls in a different week, month and year.
        const at = (hour: number) => jest.useFakeTimers().setSystemTime(new Date(2023, 0, 1, hour));

        test("has no boundary by default and follows the calendar day", () => {
            at(6);
            expect(globalDateProvider.getDayBoundary()).toBe(null);
            expect(globalDateProvider.today.format("YYYY-MM-DD")).toBe("2023-01-01");
            expect(globalDateProvider.today.week()).toBe(moment().week());
        });

        test("a midnight boundary does not move the day", () => {
            at(6);
            const dayBoundary: IDayBoundary = { hour: 0, minute: 0, second: 0 };
            globalDateProvider.setDayBoundary(dayBoundary);
            expect(globalDateProvider.getDayBoundary()).toEqual(dayBoundary);
            expect(globalDateProvider.today.format("YYYY-MM-DD")).toBe("2023-01-01");
        });

        test("a time before the boundary is still the day before", () => {
            at(6);
            const dayBoundary: IDayBoundary = { hour: 23, minute: 0, second: 0 };
            globalDateProvider.setDayBoundary(dayBoundary);
            expect(globalDateProvider.getDayBoundary()).toEqual(dayBoundary);

            const today = globalDateProvider.today;
            expect(today.format("YYYY-MM-DD")).toBe("2022-12-31");
            expect(today.year()).toBe(2022);
            expect(today.month()).toBe(11);
            expect(today.week()).toBe(moment("2022-12-31").week());
        });

        test("a time after the boundary is the same day", () => {
            at(23);
            globalDateProvider.setDayBoundary({ hour: 23, minute: 0, second: 0 });
            expect(globalDateProvider.today.format("YYYY-MM-DD")).toBe("2023-01-01");
        });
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

import { DebugLogger, DebugLoggerInstance } from "src/data/debug-logger";

describe("DebugLogger", () => {
    test("getAllLogs joins only non-empty log categories", () => {
        const logger = new DebugLogger();
        expect(logger.getAllLogs()).toEqual("");

        logger.log("load failed", "error");
        expect(logger.getAllLogs()).toEqual("load failed");

        logger.log("started", "info");
        logger.log("deprecated option", "warning");
        expect(logger.getAllLogs()).toEqual("started\ndeprecated option\nload failed");
    });

    test("emptyLog and emptyLogs clear recorded messages", () => {
        const logger = new DebugLogger();
        logger.log("info msg", "info");
        logger.log("warn msg", "warning");
        logger.log("err msg", "error");

        logger.emptyLog("warning");
        expect(logger.getLog("warning")).toEqual("");
        expect(logger.getAllLogs()).toEqual("info msg\nerr msg");

        logger.emptyLogs();
        expect(logger.getAllLogs()).toEqual("");
    });

    test("DebugLoggerInstance returns a shared singleton", () => {
        const first = DebugLoggerInstance.getInstance();
        const second = DebugLoggerInstance.getInstance();
        expect(first).toBe(second);
    });
});

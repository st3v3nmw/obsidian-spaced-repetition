import { HistoryEvent } from "src/history/history-events";
import { HistoryReadResult, IHistoryStore } from "src/history/history-store";

/**
 * Keeps the history in memory only.
 */
export class InMemoryHistoryStore implements IHistoryStore {
    public readonly location: string = "memory";

    public events: HistoryEvent[] = [];

    append(event: HistoryEvent): Promise<void> {
        this.events.push(event);
        return Promise.resolve();
    }

    readAll(): Promise<HistoryReadResult> {
        return Promise.resolve({
            events: [...this.events].sort((a, b) => a.ts - b.ts),
            corruptLines: [],
        });
    }

    moveTo(_folder: string): Promise<number> {
        throw new Error("The history in memory can't be moved");
    }
}

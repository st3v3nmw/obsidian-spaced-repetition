import * as fs from "fs";
import * as path from "path";

function isoDate(offsetDays: number): string {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Renders {{today}}, {{today+3}} and {{today-2}} into real dates so due states hold on any day.
export function renderVault(source: string, target: string): void {
    fs.rmSync(target, { recursive: true, force: true });
    fs.mkdirSync(target, { recursive: true });

    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
        const from = path.join(source, entry.name);
        const to = path.join(target, entry.name);
        if (entry.isDirectory()) {
            renderVault(from, to);
        } else {
            const text = fs
                .readFileSync(from, "utf8")
                .replace(/\{\{today([+-]\d+)?\}\}/g, (_, offset?: string) =>
                    isoDate(offset ? Number(offset) : 0),
                );
            fs.writeFileSync(to, text);
        }
    }
}

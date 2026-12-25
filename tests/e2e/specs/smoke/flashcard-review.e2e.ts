import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../../capture";
import { FILES } from "../../fixtures";
import {
    currentCardText,
    isoDate,
    openDeck,
    rate,
    reviewCards,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../../helpers";

function comment(note: string, cardText: string): { due: string; interval: number; ease: number } {
    const escaped = cardText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = note.match(
        new RegExp(`${escaped}\\n<!--SR:!(\\d{4}-\\d{2}-\\d{2}),(\\d+),(\\d+)`),
    );
    if (!match) throw new Error(`no scheduling comment after "${cardText}"`);
    return { due: match[1], interval: Number(match[2]), ease: Number(match[3]) };
}

describe("Flashcard review", function () {
    before(async function () {
        await waitForPluginReady();
        await startFlashcardReview();
    });

    it("reschedules due cards and schedules new ones when they are rated Good", async function () {
        await openDeck("africa");
        // 3 due and 1 new; the later card is not shown.
        await capture("review/question", { selector: ".sr-view" });
        const first = await currentCardText();
        await showAnswer();
        await capture("review/answer", { selector: ".sr-view" });
        await rate("good");
        const fronts = [first, ...(await reviewCards(3, "good"))];
        expect(fronts.join(" ")).not.toContain("Algeria");

        await browser.waitUntil(
            async () => (await obsidianPage.read(FILES.africa)).includes("Kigali\n<!--SR:"),
            { timeoutMsg: "the new card was not scheduled" },
        );

        const note = await obsidianPage.read(FILES.africa);
        const kenya = comment(note, "What is the capital of Kenya::Nairobi");
        expect(kenya.due > isoDate(0)).toBe(true);
        expect(kenya.interval).toBeGreaterThan(4);
        expect(comment(note, "What is the capital of Ghana::Accra").due > isoDate(0)).toBe(true);
        // The card that was not due is unchanged.
        expect(comment(note, "Which country in Africa has the largest area::Algeria")).toEqual({
            due: isoDate(12),
            interval: 30,
            ease: 270,
        });
    });

    it("lowers the ease of a due card that is rated Again", async function () {
        await browser.keys("Escape");
        await startFlashcardReview();
        await openDeck("cells");
        // Due cards come first.
        const [front] = await reviewCards(1, "again");
        expect(front).toContain("assemble proteins");

        await browser.waitUntil(
            async () => {
                const note = await obsidianPage.read(FILES.cells);
                return (
                    comment(note, "==Ribosomes== assemble proteins from amino acids.").ease < 250
                );
            },
            { timeoutMsg: "rating Again did not lower the ease" },
        );
    });
});

// @e2e smoke
import { browser, expect } from "@wdio/globals";
import { obsidianPage } from "wdio-obsidian-service";

import { capture } from "../capture";
import { DECKS, FILES } from "../fixtures";
import {
    clickCardMenuItem,
    closeReview,
    currentCardText,
    isMobileRun,
    isoDate,
    openDeck,
    rate,
    readDeckTree,
    restartObsidian,
    reviewCards,
    showAnswer,
    startFlashcardReview,
    waitForPluginReady,
} from "../helpers";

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

    it("runs with the layout of the platform it was started for", async function () {
        const wantMobile = !!browser.requestedCapabilities["wdio:obsidianOptions"]?.emulateMobile;
        const [isMobile, bodyClass] = await browser.execute(() => [
            (window as any).app.isMobile,
            document.body.classList.contains("is-mobile"),
        ]);
        expect(isMobile).toBe(wantMobile);
        expect(bodyClass).toBe(wantMobile);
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
        await closeReview();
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

    it("suspends a card from the card menu", async function () {
        await closeReview();
        await startFlashcardReview();
        await openDeck("genetics");
        // The card text starts with the breadcrumb; the question is its last line.
        const question = (await currentCardText()).trim().split("\n").pop() ?? "";
        expect(question).not.toBe("");
        await clickCardMenuItem("Suspend card");

        await browser.waitUntil(
            async () => (await obsidianPage.read(FILES.genetics)).includes("suspended"),
            { timeoutMsg: "the card was not marked suspended" },
        );
        // The marker sits right after the card that was showing, and only there.
        const lines = (await obsidianPage.read(FILES.genetics)).split("\n");
        const at = lines.findIndex((line) => line.startsWith(question));
        expect(lines[at + 1]).toMatch(/^<!--SR:!\S+,\d+,\d+,suspended-->$/);
        expect(lines.filter((line) => line.includes("suspended"))).toHaveLength(1);
    });

    it("leaves the schedule alone in cram mode", async function () {
        const before = await obsidianPage.read(FILES.verbs);
        await closeReview();
        await startFlashcardReview("cram");
        await openDeck("verbs");
        await reviewCards(2, "easy");

        // A normal review syncs, so anything cram wrote would show by now.
        await closeReview();
        await startFlashcardReview();
        await browser.waitUntil(async () => "verbs" in (await readDeckTree()));
        expect(await obsidianPage.read(FILES.verbs)).toBe(before);
        expect((await readDeckTree())["verbs"]).toEqual(DECKS.verbs);
    });

    it("closes the review with Escape on desktop", async function () {
        if (isMobileRun()) return this.skip();
        await closeReview();
        await startFlashcardReview();
        await browser.keys("Escape");
        await browser.waitUntil(
            async () =>
                browser.execute(
                    () =>
                        ![...document.querySelectorAll<HTMLElement>(".sr-view")].some(
                            (e) => e.offsetParent !== null,
                        ),
                ),
            { timeoutMsg: "Escape did not close the review" },
        );
    });

    it("keeps the new schedules after Obsidian restarts", async function () {
        await restartObsidian();
        await startFlashcardReview();
        await browser.waitUntil(async () => "africa" in (await readDeckTree()), {
            timeoutMsg: "deck tree never showed after the restart",
        });

        const tree = await readDeckTree();
        // All five Africa cards were rated or are scheduled later.
        expect(tree["africa"]).toEqual({ due: 0, new: 0, later: 5, total: 5 });
        // One Genetics card is suspended and the cram review changed nothing.
        expect(tree["genetics"]).toEqual({ due: 0, new: 2, later: 0, total: 2 });
        expect(tree["verbs"]).toEqual(DECKS.verbs);
    });
});

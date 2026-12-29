// @e2e vault=empty
import { expect } from "@wdio/globals";

import { moveNote, restartObsidian, reviewTree, waitForPluginReady, writeNote } from "../helpers";

const CARD = (n: number) => `Question ${n}::Answer ${n}`;

describe("Deck sources", function () {
    before(async function () {
        await waitForPluginReady();
    });

    it("builds subdecks from a hierarchical tag", async function () {
        await writeNote("Tags/Optics.md", `#flashcards/science/physics/optics\n\n${CARD(1)}\n`);
        await writeNote("Tags/Motion.md", `#flashcards/science/physics/motion\n\n${CARD(2)}\n`);
        const tree = await reviewTree();
        expect(tree["optics"].total).toBe(1);
        expect(tree["motion"].total).toBe(1);
        expect(tree["physics"].total).toBe(2);
        expect(tree["science"].total).toBe(2);
    });

    it("gives the cards after each tag to that tag's deck", async function () {
        await writeNote(
            "Tags/Sections.md",
            `#flashcards/alpha\n${CARD(1)}\n\n${CARD(2)}\n\n${CARD(3)}\n\n#flashcards/beta\n${CARD(4)}\n\n${CARD(5)}\n\n#flashcards/gamma\n${CARD(6)}\n`,
        );
        const tree = await reviewTree();
        expect(tree["alpha"].total).toBe(3);
        expect(tree["beta"].total).toBe(2);
        expect(tree["gamma"].total).toBe(1);
    });

    it("puts a card in every deck it is tagged with", async function () {
        await writeNote(
            "Tags/Many.md",
            "#flashcards/language/words #flashcards/trivia #flashcards/learned-from-tv\nA group of cats is called a::clowder\n",
        );
        const tree = await reviewTree();
        for (const deck of ["words", "trivia", "learned-from-tv"]) {
            expect(tree[deck].total).toBe(1);
        }
    });

    it("keeps a question-specific tag to its own card", async function () {
        await writeNote(
            "Tags/Specific.md",
            `#flashcards/specific-a\n${CARD(1)}\n\n#flashcards/specific-b ${CARD(2)}\n\n${CARD(3)}\n`,
        );
        const tree = await reviewTree();
        expect(tree["specific-a"].total).toBe(2);
        expect(tree["specific-b"].total).toBe(1);
    });

    it("leaves out notes with an ignored tag", async function () {
        await writeNote("Ignored/Tag.md", `#flashcards/ignored-tag #skip-me\n\n${CARD(1)}\n`);
        await restartObsidian({ flashcardTagsToIgnore: ["#skip-me"] });
        const tree = await reviewTree();
        expect(tree).not.toHaveProperty("ignored-tag");
        expect(tree["optics"].total).toBe(1);
    });

    it("leaves out notes in an ignored folder", async function () {
        await writeNote("Private/Secret.md", `#flashcards/hidden\n\n${CARD(1)}\n`);
        await restartObsidian({ flashcardTagsToIgnore: [], flashcardFoldersToIgnore: ["Private"] });
        const tree = await reviewTree();
        expect(tree).not.toHaveProperty("hidden");
        expect(tree).toHaveProperty("ignored-tag");
    });

    it("names decks after folders when folder decks are on, and follows a moved note", async function () {
        await writeNote("Folders/Maths/Algebra/Equations.md", `${CARD(1)}\n\n${CARD(2)}\n`);
        await restartObsidian({ flashcardFoldersToIgnore: [], convertFoldersToDecks: true });
        let tree = await reviewTree();
        expect(tree["Equations"]).toBeUndefined();
        expect(tree["Algebra"].total).toBe(2);
        expect(tree["Maths"].total).toBe(2);

        await moveNote("Folders/Maths/Algebra/Equations.md", "Folders/Physics/Equations.md");
        tree = await reviewTree();
        expect(tree["Physics"].total).toBe(2);
        expect(tree["Algebra"]).toBeUndefined();
    });
});

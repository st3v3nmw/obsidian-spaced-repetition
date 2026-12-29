import { CardType } from "src/data/data-structures/card/questions/question";
import {
    CardFrontBack,
    CardFrontBackUtil,
    QuestionTypeClozeFormatter,
} from "src/data/data-structures/card/questions/question-type";
import { DEFAULT_SETTINGS, SRSettings } from "src/data/settings";

test("CardType.SingleLineBasic", () => {
    expect(CardFrontBackUtil.expand(CardType.SingleLineBasic, "A::B", DEFAULT_SETTINGS)).toEqual([
        new CardFrontBack("A", "B"),
    ]);
});

test("CardType.SingleLineReversed", () => {
    expect(
        CardFrontBackUtil.expand(CardType.SingleLineReversed, "A:::B", DEFAULT_SETTINGS),
    ).toEqual([new CardFrontBack("A", "B"), new CardFrontBack("B", "A")]);
});

test("Single line separators inside inline code don't split the card", () => {
    expect(
        CardFrontBackUtil.expand(
            CardType.SingleLineBasic,
            "What does `std::move` do?::It casts to an rvalue",
            DEFAULT_SETTINGS,
        ),
    ).toEqual([new CardFrontBack("What does `std::move` do?", "It casts to an rvalue")]);

    expect(
        CardFrontBackUtil.expand(
            CardType.SingleLineReversed,
            "The `a:::b` syntax:::A reversed card",
            DEFAULT_SETTINGS,
        ),
    ).toEqual([
        new CardFrontBack("The `a:::b` syntax", "A reversed card"),
        new CardFrontBack("A reversed card", "The `a:::b` syntax"),
    ]);
});

describe("CardType.MultiLineBasic", () => {
    test("Basic", () => {
        expect(
            CardFrontBackUtil.expand(
                CardType.MultiLineBasic,
                "A1\nA2\n?\nB1\nB2",
                DEFAULT_SETTINGS,
            ),
        ).toEqual([new CardFrontBack("A1\nA2", "B1\nB2")]);
    });
});

test("CardType.MultiLineReversed", () => {
    expect(
        CardFrontBackUtil.expand(
            CardType.MultiLineReversed,
            "A1\nA2\n??\nB1\nB2",
            DEFAULT_SETTINGS,
        ),
    ).toEqual([new CardFrontBack("A1\nA2", "B1\nB2"), new CardFrontBack("B1\nB2", "A1\nA2")]);
});

test("CardType.Cloze", () => {
    const clozeFormatter = new QuestionTypeClozeFormatter();

    expect(
        CardFrontBackUtil.expand(
            CardType.Cloze,
            "This is a very ==interesting== test",
            DEFAULT_SETTINGS,
        ),
    ).toEqual([
        new CardFrontBack(
            "This is a very " + clozeFormatter.asking() + " test",
            "This is a very " + clozeFormatter.showingAnswer("interesting") + " test",
        ),
    ]);

    const settings2: SRSettings = DEFAULT_SETTINGS;
    settings2.clozePatterns = [
        "==[123;;]answer[;;hint]==",
        "**[123;;]answer[;;hint]**",
        "{{[123;;]answer[;;hint]}}",
    ];

    expect(
        CardFrontBackUtil.expand(CardType.Cloze, "This is a very **interesting** test", settings2),
    ).toEqual([
        new CardFrontBack(
            "This is a very " + clozeFormatter.asking() + " test",
            "This is a very " + clozeFormatter.showingAnswer("interesting") + " test",
        ),
    ]);

    expect(
        CardFrontBackUtil.expand(CardType.Cloze, "This is a very {{interesting}} test", settings2),
    ).toEqual([
        new CardFrontBack(
            "This is a very " + clozeFormatter.asking() + " test",
            "This is a very " + clozeFormatter.showingAnswer("interesting") + " test",
        ),
    ]);

    expect(
        CardFrontBackUtil.expand(
            CardType.Cloze,
            "This is a really very {{interesting}} and ==fascinating== and **great** test",
            settings2,
        ),
    ).toEqual([
        new CardFrontBack(
            "This is a really very interesting and <span style='color:#2196f3'>[...]</span> and great test",
            "This is a really very interesting and <span style='color:#2196f3'>fascinating</span> and great test",
        ),
        new CardFrontBack(
            "This is a really very interesting and fascinating and <span style='color:#2196f3'>[...]</span> test",
            "This is a really very interesting and fascinating and <span style='color:#2196f3'>great</span> test",
        ),
        new CardFrontBack(
            "This is a really very <span style='color:#2196f3'>[...]</span> and fascinating and great test",
            "This is a really very <span style='color:#2196f3'>interesting</span> and fascinating and great test",
        ),
    ]);
});

describe("CardType.Cloze with numbers before ;;", () => {
    const formatter = new QuestionTypeClozeFormatter();
    const withPatterns = (clozePatterns: string[]): SRSettings => ({
        ...DEFAULT_SETTINGS,
        clozePatterns,
    });
    const expand = (
        text: string,
        settings: SRSettings = withPatterns(["==[123;;]answer[;;hint]=="]),
    ) => CardFrontBackUtil.expand(CardType.Cloze, text, settings);

    test("a number answer with a hint is not a card number", () => {
        expect(expand("It was ==2024;;year==")).toEqual([
            new CardFrontBack(
                "It was " + formatter.asking("2024", "year"),
                "It was " + formatter.showingAnswer("2024", "year"),
            ),
        ]);
    });

    test("a long number does not make a card for every number below it", () => {
        const start = Date.now();
        expect(expand("It was ==20240101;;date==")).toHaveLength(1);
        expect(Date.now() - start).toBeLessThan(1000);
    });

    test("a number up to the limit is still a card number", () => {
        const cards = expand("==1;;a== and ==50;;b==");
        expect(cards).toHaveLength(50);
        expect(cards[0].front).toBe(formatter.asking() + " and b");
        expect(cards[49].front).toBe("a and " + formatter.asking());
    });

    test("a card number in front lets a small number answer have a hint", () => {
        expect(expand("It weighs ==1;;5;;kg==")).toEqual([
            new CardFrontBack(
                "It weighs " + formatter.asking("5", "kg"),
                "It weighs " + formatter.showingAnswer("5"),
            ),
        ]);
    });

    test("a gap in the numbers keeps the index of each card", () => {
        const cards = expand("==1;;a== and ==3;;b==");
        expect(cards).toHaveLength(3);
        expect(cards[2].front).toBe("a and " + formatter.asking());
    });

    test("a number past the limit is part of the answer in every cloze of the block", () => {
        const cards = expand("==2024;;year== and ==1999==");
        expect(cards).toEqual([
            new CardFrontBack(
                formatter.asking("2024", "year") + " and 1999",
                formatter.showingAnswer("2024") + " and 1999",
            ),
            new CardFrontBack(
                "2024 and " + formatter.asking(),
                "2024 and " + formatter.showingAnswer("1999"),
            ),
        ]);
    });

    test.each([
        ["{{[123::]answer[::hint]}}", "It was {{2024::year}}"],
        ["==answer==[^\\[hint\\]][\\[^123\\]]", "It was ==2024==^[year][^2024]"],
    ])("works with the custom pattern %s", (pattern, text) => {
        const cards = expand(text, withPatterns([pattern]));
        expect(cards).toHaveLength(1);
        expect(cards[0].back).toContain("2024");
    });

    test("math clozes keep their numbers when another cloze is in the note", () => {
        const cards = expand("$\\cloze[1]{a}{} + \\cloze[2]{b}{}$ in ==2024;;year==");
        expect(cards.length).toBeGreaterThan(0);
        expect(cards.length).toBeLessThanOrEqual(3);
    });
});

import { generateRandomId } from "src/utils/random-id";

test("Has the given length, and only uses digits and lowercase letters", () => {
    for (const length of [1, 8, 12, 100]) {
        expect(generateRandomId(length)).toMatch(new RegExp(`^[0-9a-z]{${length}}$`));
    }
    expect(generateRandomId(12)).not.toEqual(generateRandomId(12));
});

test.each([0, -1, 1.5, NaN])("The length %d is rejected", (length) => {
    expect(() => generateRandomId(length)).toThrow(`invalid length ${length}`);
});

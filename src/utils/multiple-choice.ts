const OWN_CHECKBOX_SELECTOR =
    ":scope > input[type='checkbox'], :scope > p > input[type='checkbox']";
const INTERACTIVE_TARGET_SELECTOR =
    "a, button, audio, video, summary, input:not(.task-list-item-checkbox)";

function getOwnCheckbox(li: HTMLElement): HTMLInputElement | null {
    return (
        li.querySelector<HTMLInputElement>(OWN_CHECKBOX_SELECTOR) ??
        li.querySelector<HTMLInputElement>("input[type='checkbox']")
    );
}

/**
 * Returns only top-level task list items inside `container`, excluding items
 * inside `.sr-context` and nested task list items so parent options stay intact.
 */
export function getTopLevelTaskListItems(container: HTMLElement): HTMLElement[] {
    const allItems = container.querySelectorAll<HTMLElement>("li.task-list-item");
    const result: HTMLElement[] = [];

    allItems.forEach((li) => {
        if (li.closest(".sr-context") !== null) {
            return;
        }
        const parentTask = li.parentElement?.closest("li.task-list-item") ?? null;
        if (parentTask !== null && container.contains(parentTask)) {
            return;
        }
        result.push(li);
    });

    return result;
}

/**
 * Reads whether each option represents a correct choice before the front DOM is sanitized.
 */
export function extractCorrectOptionFlags(items: HTMLElement[]): boolean[] {
    return items.map((li) => {
        const checkbox = getOwnCheckbox(li);
        return Boolean(checkbox?.checked || li.dataset.task === "x" || li.dataset.task === "X");
    });
}

/**
 * Clears checked markers from a front-side option so themes and CSS snippets
 * cannot visually leak the answer before the card is flipped.
 */
export function sanitizeFrontOptionElement(li: HTMLElement): void {
    li.classList.remove("is-checked");
    li.removeAttribute("data-task");

    const checkbox = getOwnCheckbox(li);
    if (checkbox !== null) {
        checkbox.checked = false;
        checkbox.removeAttribute("checked");
    }
}

/**
 * Returns true when a question has more than one correct option and should
 * allow toggling multiple selections before revealing the answer.
 */
export function isMultiSelectQuestion(correctFlags: boolean[]): boolean {
    return correctFlags.filter(Boolean).length > 1;
}

/**
 * Computes the feedback CSS classes applied to an option on the card back.
 * Never includes `sr-multiple-choice-selected` so the back state only shows feedback classes.
 */
export function getMultipleChoiceBackClasses(
    isCorrect: boolean,
    isSelected: boolean,
    isMultiSelect: boolean,
): string[] {
    if (isCorrect) {
        return isMultiSelect && !isSelected
            ? ["sr-multiple-choice-correct", "sr-multiple-choice-missed"]
            : ["sr-multiple-choice-correct"];
    }
    if (isSelected) {
        return ["sr-multiple-choice-wrong"];
    }
    return [];
}

/**
 * Maps a keyboard event `code` (`Digit1`-`Digit9` or `Numpad1`-`Numpad9`)
 * to a zero-based multiple-choice option index, or `null` otherwise.
 */
export function getMultipleChoiceOptionIndexFromKey(code: string): number | null {
    const match = code.match(/^(?:Digit|Numpad)([1-9])$/);
    if (!match) {
        return null;
    }
    return Number(match[1]) - 1;
}

/**
 * Returns true when a click on an option should be left to normal browser/Obsidian
 * behavior (text selection for copying, links, buttons, media controls, etc.).
 */
export function shouldIgnoreMultipleChoiceClick(
    target: EventTarget | null,
    selectionText: string,
): boolean {
    if (selectionText.trim().length > 0) {
        return true;
    }
    if (target instanceof Element && target.closest(INTERACTIVE_TARGET_SELECTOR) !== null) {
        return true;
    }
    return false;
}

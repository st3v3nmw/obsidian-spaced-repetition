const STANDARD_TASK_OPTION_REGEX = /^\s*[-*+]\s+\[([ xX])\]\s+\S/;
const TASK_FREE_OPTION_REGEX = /^(\s*[-*+]\s+)\(([ xX])\)(\s+\S.*)$/;
const FENCE_LINE_REGEX = /^\s*(`{3,}|~{3,})/;

function updateActiveFence(
    line: string,
    activeFence: string | null,
): {
    isFence: boolean;
    activeFence: string | null;
} {
    const fenceMatch = line.match(FENCE_LINE_REGEX);
    if (!fenceMatch) {
        return { isFence: false, activeFence };
    }
    const fence = fenceMatch[1];
    if (activeFence === null) {
        return { isFence: true, activeFence: fence };
    }
    if (fence[0] === activeFence[0] && fence.length >= activeFence.length) {
        return { isFence: true, activeFence: null };
    }
    return { isFence: true, activeFence };
}

function hasValidOptionLines(text: string, optionRegex: RegExp, markGroupIndex: number): boolean {
    let totalOptions = 0;
    let correctOptions = 0;
    let activeFence: string | null = null;

    for (const line of text.split("\n")) {
        const fenceState = updateActiveFence(line, activeFence);
        activeFence = fenceState.activeFence;
        if (fenceState.isFence || activeFence !== null) {
            continue;
        }

        const optionMatch = line.match(optionRegex);
        if (optionMatch) {
            totalOptions++;
            const mark = optionMatch[markGroupIndex];
            if (mark === "x" || mark === "X") {
                correctOptions++;
            }
        }
    }

    return totalOptions >= 2 && correctOptions >= 1;
}

/**
 * Returns true when `text` contains at least two task-free MCQ option lines
 * (`- ( )` / `- (x)`) outside fenced code blocks, with at least one marked correct.
 */
export function hasTaskFreeMultipleChoiceOptions(text: string): boolean {
    return hasValidOptionLines(text, TASK_FREE_OPTION_REGEX, 2);
}

/**
 * Converts task-free MCQ syntax (`- ( )` / `- (x)`) to Markdown checklist syntax
 * (`- [ ]` / `- [x]`) for rendering only, without altering the underlying note.
 */
export function convertTaskFreeMultipleChoiceToChecklists(markdown: string): string {
    if (!hasTaskFreeMultipleChoiceOptions(markdown)) {
        return markdown;
    }

    let activeFence: string | null = null;
    return markdown
        .split("\n")
        .map((line) => {
            const fenceState = updateActiveFence(line, activeFence);
            activeFence = fenceState.activeFence;
            if (fenceState.isFence || activeFence !== null) {
                return line;
            }
            return line.replace(TASK_FREE_OPTION_REGEX, "$1[$2]$3");
        })
        .join("\n");
}

/**
 * Returns true when `frontText` contains at least two MCQ option lines —
 * either Markdown task list items (`- [ ]` / `- [x]`) or task-free options
 * (`- ( )` / `- (x)`) — outside fenced code blocks, with at least one marked correct.
 */
export function hasMultipleChoiceOptions(frontText: string): boolean {
    return (
        hasValidOptionLines(frontText, STANDARD_TASK_OPTION_REGEX, 1) ||
        hasTaskFreeMultipleChoiceOptions(frontText)
    );
}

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

export interface OrderedMultipleChoiceOption {
    element: HTMLElement;
    originalIndex: number;
}

/**
 * Produces a Fisher-Yates shuffled permutation of `[0, ..., length - 1]`.
 */
export function createShuffledOrder(length: number, rng: () => number = Math.random): number[] {
    const order = Array.from({ length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

/**
 * Produces a permutation that shuffles options only within their own parent list
 * element, so separate task lists inside the same card are never mixed together.
 */
export function createGroupedShuffleOrder(
    items: HTMLElement[],
    rng: () => number = Math.random,
): number[] {
    const order = Array.from({ length: items.length }, (_, i) => i);
    const groups = new Map<HTMLElement | null, number[]>();

    items.forEach((item, index) => {
        const parent = item.parentElement;
        const group = groups.get(parent);
        if (group) {
            group.push(index);
        } else {
            groups.set(parent, [index]);
        }
    });

    groups.forEach((slotIndices) => {
        if (slotIndices.length <= 1) {
            return;
        }
        const permutation = createShuffledOrder(slotIndices.length, rng);
        const originalValues = slotIndices.map((slot) => order[slot]);
        slotIndices.forEach((slot, pos) => {
            order[slot] = originalValues[permutation[pos]];
        });
    });

    return order;
}

/**
 * Reorders DOM option elements in place according to `order` without disturbing
 * non-option sibling nodes, and returns each element paired with its original index.
 */
export function applyMultipleChoiceOrder(
    items: HTMLElement[],
    order: number[],
): OrderedMultipleChoiceOption[] {
    if (order.length !== items.length) {
        return items.map((element, originalIndex) => ({ element, originalIndex }));
    }

    const groups = new Map<HTMLElement, number[]>();
    items.forEach((item, slotIndex) => {
        const parent = item.parentElement;
        if (!parent) {
            return;
        }
        const group = groups.get(parent);
        if (group) {
            group.push(slotIndex);
        } else {
            groups.set(parent, [slotIndex]);
        }
    });

    groups.forEach((slotIndices, parent) => {
        if (slotIndices.length <= 1) {
            return;
        }
        const anchors = slotIndices.map((slotIndex) => {
            const anchor = parent.ownerDocument.createComment("sr-mcq-slot");
            parent.insertBefore(anchor, items[slotIndex]);
            return anchor;
        });

        slotIndices.forEach((slotIndex, pos) => {
            const targetItem = items[order[slotIndex]];
            parent.insertBefore(targetItem, anchors[pos]);
            anchors[pos].remove();
        });
    });

    return order.map((originalIndex) => ({ element: items[originalIndex], originalIndex }));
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

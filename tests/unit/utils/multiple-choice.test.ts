import {
    applyMultipleChoiceOrder,
    convertTaskFreeMultipleChoiceToChecklists,
    createGroupedShuffleOrder,
    createShuffledOrder,
    extractCorrectOptionFlags,
    getMultipleChoiceBackClasses,
    getMultipleChoiceOptionIndexFromKey,
    getTopLevelTaskListItems,
    hasMultipleChoiceOptions,
    hasTaskFreeMultipleChoiceOptions,
    isMultiSelectQuestion,
    sanitizeFrontOptionElement,
    shouldIgnoreMultipleChoiceClick,
} from "src/utils/multiple-choice";

function createTaskItem(options: {
    text: string;
    checked?: boolean;
    taskAttr?: string;
}): HTMLLIElement {
    const li = document.createElement("li");
    li.className = "task-list-item";
    if (options.checked) {
        li.classList.add("is-checked");
    }
    if (options.taskAttr !== undefined) {
        li.dataset.task = options.taskAttr;
    }
    const input = document.createElement("input");
    input.type = "checkbox";
    input.className = "task-list-item-checkbox";
    if (options.checked) {
        input.checked = true;
        input.setAttribute("checked", "");
    }
    li.appendChild(input);
    li.appendChild(document.createTextNode(options.text));
    return li;
}

describe("multiple-choice utilities", () => {
    describe("getTopLevelTaskListItems", () => {
        test("returns flat top-level task list items", () => {
            const container = document.createElement("div");
            const ul = document.createElement("ul");
            const a = createTaskItem({ text: "A" });
            const b = createTaskItem({ text: "B", checked: true });
            ul.append(a, b);
            container.appendChild(ul);

            expect(getTopLevelTaskListItems(container)).toEqual([a, b]);
        });

        test("excludes nested task list items", () => {
            const container = document.createElement("div");
            const outerUl = document.createElement("ul");
            const outer = createTaskItem({ text: "Outer" });
            const innerUl = document.createElement("ul");
            const inner = createTaskItem({ text: "Inner", checked: true });
            innerUl.appendChild(inner);
            outer.appendChild(innerUl);
            outerUl.appendChild(outer);
            container.appendChild(outerUl);

            expect(getTopLevelTaskListItems(container)).toEqual([outer]);
        });

        test("excludes task list items inside .sr-context", () => {
            const container = document.createElement("div");
            const context = document.createElement("div");
            context.className = "sr-context";
            const contextUl = document.createElement("ul");
            contextUl.appendChild(createTaskItem({ text: "Context item" }));
            context.appendChild(contextUl);

            const bodyUl = document.createElement("ul");
            const option = createTaskItem({ text: "Option" });
            bodyUl.appendChild(option);
            container.append(context, bodyUl);

            expect(getTopLevelTaskListItems(container)).toEqual([option]);
        });
    });

    describe("extractCorrectOptionFlags", () => {
        test("detects checked checkboxes and data-task x/X", () => {
            const unchecked = createTaskItem({ text: "Wrong", taskAttr: " " });
            const checkedInput = createTaskItem({ text: "Right 1", checked: true });
            const lowerX = createTaskItem({ text: "Right 2", taskAttr: "x" });
            const upperX = createTaskItem({ text: "Right 3", taskAttr: "X" });

            const noCheckbox = document.createElement("li");
            noCheckbox.className = "task-list-item";
            noCheckbox.dataset.task = "x";

            expect(
                extractCorrectOptionFlags([unchecked, checkedInput, lowerX, upperX, noCheckbox]),
            ).toEqual([false, true, true, true, true]);
        });

        test("falls back to descendant checkbox when not direct child", () => {
            const li = document.createElement("li");
            const wrapper = document.createElement("div");
            const input = document.createElement("input");
            input.type = "checkbox";
            input.checked = true;
            wrapper.appendChild(input);
            li.appendChild(wrapper);

            expect(extractCorrectOptionFlags([li])).toEqual([true]);
        });
    });

    describe("sanitizeFrontOptionElement", () => {
        test("removes checked markers and unchecks checkbox", () => {
            const li = createTaskItem({ text: "Answer", checked: true, taskAttr: "x" });
            sanitizeFrontOptionElement(li);

            expect(li.classList.contains("is-checked")).toBe(false);
            expect(li.hasAttribute("data-task")).toBe(false);
            const input = li.querySelector<HTMLInputElement>("input[type='checkbox']");
            expect(input?.checked).toBe(false);
            expect(input?.hasAttribute("checked")).toBe(false);
        });

        test("handles task item without a checkbox safely", () => {
            const li = document.createElement("li");
            li.classList.add("is-checked");
            li.dataset.task = "x";

            expect(() => sanitizeFrontOptionElement(li)).not.toThrow();
            expect(li.classList.contains("is-checked")).toBe(false);
            expect(li.hasAttribute("data-task")).toBe(false);
        });
    });

    describe("shouldIgnoreMultipleChoiceClick", () => {
        test("ignores clicks when text is selected", () => {
            const li = document.createElement("li");
            expect(shouldIgnoreMultipleChoiceClick(li, "copied text")).toBe(true);
            expect(shouldIgnoreMultipleChoiceClick(li, "   ")).toBe(false);
        });

        test("ignores clicks on links, nested link children, and buttons", () => {
            const li = document.createElement("li");
            const link = document.createElement("a");
            const span = document.createElement("span");
            link.appendChild(span);
            const button = document.createElement("button");
            li.append(link, button);

            expect(shouldIgnoreMultipleChoiceClick(link, "")).toBe(true);
            expect(shouldIgnoreMultipleChoiceClick(span, "")).toBe(true);
            expect(shouldIgnoreMultipleChoiceClick(button, "")).toBe(true);
            expect(shouldIgnoreMultipleChoiceClick(li, "")).toBe(false);
            expect(shouldIgnoreMultipleChoiceClick(null, "")).toBe(false);
        });
    });

    describe("getMultipleChoiceOptionIndexFromKey", () => {
        test("maps Digit1-9 and Numpad1-9 to zero-based indices", () => {
            for (let i = 1; i <= 9; i++) {
                expect(getMultipleChoiceOptionIndexFromKey(`Digit${i}`)).toBe(i - 1);
                expect(getMultipleChoiceOptionIndexFromKey(`Numpad${i}`)).toBe(i - 1);
            }
        });

        test("returns null for non-option keys", () => {
            expect(getMultipleChoiceOptionIndexFromKey("Digit0")).toBeNull();
            expect(getMultipleChoiceOptionIndexFromKey("Numpad0")).toBeNull();
            expect(getMultipleChoiceOptionIndexFromKey("KeyA")).toBeNull();
            expect(getMultipleChoiceOptionIndexFromKey("Enter")).toBeNull();
        });
    });

    describe("isMultiSelectQuestion", () => {
        test("returns true only when two or more options are correct", () => {
            expect(isMultiSelectQuestion([])).toBe(false);
            expect(isMultiSelectQuestion([false, false])).toBe(false);
            expect(isMultiSelectQuestion([false, true, false])).toBe(false);
            expect(isMultiSelectQuestion([true, false, true])).toBe(true);
            expect(isMultiSelectQuestion([true, true, true])).toBe(true);
        });
    });

    describe("getMultipleChoiceBackClasses", () => {
        test("handles single-select feedback classes", () => {
            expect(getMultipleChoiceBackClasses(true, true, false)).toEqual([
                "sr-multiple-choice-correct",
            ]);
            expect(getMultipleChoiceBackClasses(true, false, false)).toEqual([
                "sr-multiple-choice-correct",
            ]);
            expect(getMultipleChoiceBackClasses(false, true, false)).toEqual([
                "sr-multiple-choice-wrong",
            ]);
            expect(getMultipleChoiceBackClasses(false, false, false)).toEqual([]);
        });

        test("marks missed correct options on multi-select questions", () => {
            expect(getMultipleChoiceBackClasses(true, true, true)).toEqual([
                "sr-multiple-choice-correct",
            ]);
            expect(getMultipleChoiceBackClasses(true, false, true)).toEqual([
                "sr-multiple-choice-correct",
                "sr-multiple-choice-missed",
            ]);
            expect(getMultipleChoiceBackClasses(false, true, true)).toEqual([
                "sr-multiple-choice-wrong",
            ]);
            expect(getMultipleChoiceBackClasses(false, false, true)).toEqual([]);
        });
    });

    describe("shuffling options", () => {
        test("createShuffledOrder handles empty, single, and seeded permutations", () => {
            expect(createShuffledOrder(0)).toEqual([]);
            expect(createShuffledOrder(1)).toEqual([0]);

            const seq = [0.0, 0.5, 0.2];
            let k = 0;
            const rng = () => seq[k++ % seq.length];
            const order = createShuffledOrder(4, rng);
            expect(order).toHaveLength(4);
            expect([...order].sort()).toEqual([0, 1, 2, 3]);
            expect(order).toEqual([2, 3, 1, 0]);
        });

        test("createGroupedShuffleOrder keeps separate lists isolated", () => {
            const list1 = document.createElement("ul");
            const a = createTaskItem({ text: "A" });
            const b = createTaskItem({ text: "B" });
            list1.append(a, b);

            const list2 = document.createElement("ul");
            const c = createTaskItem({ text: "C" });
            const d = createTaskItem({ text: "D" });
            const soloList = document.createElement("ul");
            const e = createTaskItem({ text: "E" });
            list2.append(c, d);
            soloList.appendChild(e);

            // rng returning 0 rotates each multi-item group
            const order = createGroupedShuffleOrder([a, b, c, d, e], () => 0);
            expect(order).toEqual([1, 0, 3, 2, 4]);
        });

        test("applyMultipleChoiceOrder reorders DOM in place and preserves non-task siblings", () => {
            const ul = document.createElement("ul");
            const note = document.createElement("li");
            note.textContent = "Note";
            const a = createTaskItem({ text: "A" });
            const b = createTaskItem({ text: "B" });
            const c = createTaskItem({ text: "C" });
            ul.append(a, note, b, c);

            const ordered = applyMultipleChoiceOrder([a, b, c], [2, 0, 1]);
            expect(ordered.map((entry) => entry.originalIndex)).toEqual([2, 0, 1]);
            expect(Array.from(ul.children)).toEqual([c, note, a, b]);
        });

        test("applyMultipleChoiceOrder falls back to identity when order length mismatches", () => {
            const ul = document.createElement("ul");
            const a = createTaskItem({ text: "A" });
            const b = createTaskItem({ text: "B" });
            ul.append(a, b);

            const ordered = applyMultipleChoiceOrder([a, b], [0]);
            expect(ordered).toEqual([
                { element: a, originalIndex: 0 },
                { element: b, originalIndex: 1 },
            ]);
            expect(Array.from(ul.children)).toEqual([a, b]);
        });

        test("applyMultipleChoiceOrder ignores detached items and single-item groups", () => {
            const detached = createTaskItem({ text: "Detached" });
            const ul = document.createElement("ul");
            const solo = createTaskItem({ text: "Solo" });
            ul.appendChild(solo);

            const ordered = applyMultipleChoiceOrder([detached, solo], [1, 0]);
            expect(ordered.map((entry) => entry.originalIndex)).toEqual([1, 0]);
            expect(Array.from(ul.children)).toEqual([solo]);
        });
    });

    describe("hasMultipleChoiceOptions", () => {
        test("returns true for valid checklist and task-free MCQ fronts", () => {
            expect(hasMultipleChoiceOptions("Question?\n- [ ] A\n- [x] B")).toBe(true);
            expect(hasMultipleChoiceOptions("Question?\n* [ ] A\n+ [X] B")).toBe(true);
            expect(hasMultipleChoiceOptions("Question?\n- ( ) A\n- (x) B")).toBe(true);
        });

        test("returns false for incomplete checklists or fenced code blocks", () => {
            expect(hasMultipleChoiceOptions("Question?\n- [x] Only one")).toBe(false);
            expect(hasMultipleChoiceOptions("Question?\n- [ ] A\n- [ ] B")).toBe(false);
            expect(hasMultipleChoiceOptions("```\n- [ ] A\n- [x] B\n```")).toBe(false);
        });
    });

    describe("task-free multiple-choice syntax", () => {
        test("detects valid single-select and multi-select task-free options", () => {
            expect(hasTaskFreeMultipleChoiceOptions("Q?\n- ( ) A\n- (x) B")).toBe(true);
            expect(hasTaskFreeMultipleChoiceOptions("Q?\n* (x) A\n+ (X) B\n- ( ) C")).toBe(true);
        });

        test("rejects incomplete lists, prose bullets, and fenced code blocks", () => {
            expect(hasTaskFreeMultipleChoiceOptions("Q?\n- (x) Only one")).toBe(false);
            expect(hasTaskFreeMultipleChoiceOptions("Q?\n- ( ) A\n- ( ) B")).toBe(false);
            expect(hasTaskFreeMultipleChoiceOptions("- (see note)\n- (1) item")).toBe(false);
            expect(hasTaskFreeMultipleChoiceOptions("```\n- ( ) A\n- (x) B\n```")).toBe(false);
        });

        test("converts options to checklists while leaving code blocks untouched", () => {
            const input = [
                "Which planet?",
                "- ( ) Venus",
                "- (x) Mercury",
                "```markdown",
                "- ( ) Not an option",
                "- (x) Still code",
                "```",
            ].join("\n");

            expect(convertTaskFreeMultipleChoiceToChecklists(input)).toBe(
                [
                    "Which planet?",
                    "- [ ] Venus",
                    "- [x] Mercury",
                    "```markdown",
                    "- ( ) Not an option",
                    "- (x) Still code",
                    "```",
                ].join("\n"),
            );
        });

        test("returns markdown unchanged when it is not a task-free MCQ block", () => {
            const input = "Normal list:\n- ( ) Item A\n- ( ) Item B";
            expect(convertTaskFreeMultipleChoiceToChecklists(input)).toBe(input);
        });

        test("handles shorter closing fences without ending code block early", () => {
            const input = "````\n```\n- ( ) A\n- (x) B\n````\n- ( ) C\n- (x) D";
            expect(convertTaskFreeMultipleChoiceToChecklists(input)).toBe(
                "````\n```\n- ( ) A\n- (x) B\n````\n- [ ] C\n- [x] D",
            );
        });
    });
});

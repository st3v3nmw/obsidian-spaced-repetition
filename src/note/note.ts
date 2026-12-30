import { SR_METADATA_CALLOUT } from "src/data/constants";
import { Card } from "src/data/data-structures/card/card";
import { Question, QuestionText } from "src/data/data-structures/card/questions/question";
import { Deck } from "src/data/data-structures/deck/deck";
import { ISRNoteTFile } from "src/data/data-structures/file/note-file";
import { SRSettings } from "src/data/settings";
import { parse } from "src/parser";
import { splitNoteIntoFrontmatterAndContent } from "src/utils/strings";

// The parser trims trailing whitespace from lines of multiline questions.
function questionKey(text: string): string {
    return text
        .split("\n")
        .map((line) => line.trimEnd())
        .join("\n");
}

// Without the extension, so that a note comes before its copies: "Note.md" would be sorted after "Note 1.md".
function isPathBefore(path: string, otherPath: string): boolean {
    return path.replace(/\.md$/, "") < otherPath.replace(/\.md$/, "");
}

export class Note {
    file: ISRNoteTFile;
    questionList: Question[];

    get hasChanged(): boolean {
        return this.questionList.some((question) => question.hasChanged);
    }

    get filePath(): string {
        return this.file.path;
    }

    constructor(file: ISRNoteTFile, questionList: Question[], owners?: Map<string, Card>) {
        this.file = file;
        this.questionList = questionList;
        // Preserve the first occurrence within a note, then the first file by path
        // regardless of scan order. Copies get a new id lazily on first display.
        const seen = new Set<string>();
        for (const question of questionList) {
            question.note = this;
            for (const card of question.cards) {
                const id = card.id;
                if (id === null) continue;
                const owner = owners?.get(id);
                if (
                    seen.has(id) ||
                    (owner && isPathBefore(owner.question.note.filePath, this.filePath))
                ) {
                    card.id = null;
                    continue;
                }
                seen.add(id);
                if (owner && owner.question.note.filePath !== this.filePath) owner.id = null;
                owners?.set(id, card);
            }
        }
    }

    appendCardsToDeck(deck: Deck): void {
        for (const question of this.questionList) {
            for (const card of question.cards) {
                // Suspended cards are never reviewed, so they are kept out of every deck
                if (card.isSuspended) continue;
                deck.appendRepItem(question.topicPathList, card);
            }
        }
    }

    /**
     * Unsuspends every suspended card within this note.
     * The change is only in memory; call writeNoteFile() to persist it.
     *
     * @returns {number} - The number of cards that were unsuspended.
     */
    unsuspendAllCards(): number {
        let unsuspendedCount: number = 0;
        for (const question of this.questionList) {
            for (const card of question.cards) {
                if (!card.isSuspended) continue;
                card.isSuspended = false;
                question.hasChanged = true;
                unsuspendedCount++;
            }
        }
        return unsuspendedCount;
    }

    debugLogToConsole(desc: string = "") {
        let str: string = `Note: ${desc}: ${this.questionList.length} questions\r\n`;
        for (let i = 0; i < this.questionList.length; i++) {
            const q: Question = this.questionList[i];
            str += `[${i}]: ${q.questionType}: ${q.lineNo}: ${q.topicPathList?.format("|")}: ${
                q.questionText.original
            }\r\n`;
        }
        console.debug(str);
    }

    /**
     * Saves what changed while the note was loaded: schedules that don't belong to any card were dropped.
     *
     * If that fails, they stay in the note, where they do no harm. So it's only logged, because one such note must not
     * keep all other notes from being loaded.
     */
    async saveChangesFromLoading(settings: SRSettings): Promise<void> {
        if (!this.hasChanged) return;
        try {
            await this.writeNoteFile(settings);
        } catch (error) {
            console.error(`SR: Could not remove surplus schedules from "${this.filePath}"`, error);
            this.questionList.forEach((question) => (question.hasChanged = false));
        }
    }

    async writeNoteFile(settings: SRSettings): Promise<void> {
        await this.writeQuestions(
            settings,
            this.questionList.filter((question) => question.hasChanged),
        );
    }

    async writeQuestions(
        settings: SRSettings,
        questions: Question[],
        deleting = false,
    ): Promise<void> {
        if (questions.length === 0) return;
        const changes = questions.map((question) => ({
            question,
            replacement: deleting ? "" : question.formatForNote(settings),
        }));

        // Match whole parsed questions, including their schedules. Identical questions are
        // distinguished by their occurrence in the note, provided none were added or lost.
        const loaded = new Map<string, Question[]>();
        for (const question of this.questionList) {
            const key = questionKey(question.questionText.original);
            if (!loaded.has(key)) loaded.set(key, []);
            loaded.get(key).push(question);
        }

        await this.file.process((text) => {
            const [, content] = splitNoteIntoFrontmatterAndContent(text);
            const lines = text.split("\n");
            const newline = text.includes("\r\n") ? "\r\n" : "\n";
            const positions = new Map<string, number[]>();
            for (const parsed of parse(content, settings)) {
                const key = questionKey(parsed.text);
                if (!positions.has(key)) positions.set(key, []);
                positions.get(key).push(parsed.firstLineNum);
            }

            const edits = changes.map(({ question, replacement }) => {
                const original = question.questionText.original;
                const key = questionKey(original);
                const matches = positions.get(key) ?? [];
                // Empty if the question was deleted
                const originals = loaded.get(key) ?? [];
                const start = matches[originals.indexOf(question)];
                const count = key.split("\n").length;
                if (matches.length !== originals.length || start === undefined) {
                    throw new Error(
                        `The text of a card in "${this.filePath}" changed in the note since it was loaded. Reopen the review to reload it.`,
                    );
                }
                // The parser skips HTML comments, and closes code blocks that aren't closed
                if (questionKey(lines.slice(start, start + count).join("\n")) !== key) {
                    throw new Error(
                        `A card in "${this.filePath}" can't be saved, because it contains an HTML comment or a code block that isn't closed properly.`,
                    );
                }

                // Keep following text out of a collapsed callout without splitting a user's quote.
                const addBlank =
                    replacement.includes(SR_METADATA_CALLOUT) &&
                    !original.trimStart().startsWith(">") &&
                    lines[start + count]?.trim();
                const updated = (replacement + (addBlank ? "\n" : "")).replaceAll("\n", newline);
                return {
                    start,
                    count,
                    updated: updated + (lines[start + count - 1].endsWith("\r") ? "\r" : ""),
                };
            });
            for (const { start, count, updated } of edits.sort((a, b) => b.start - a.start)) {
                lines.splice(start, count, updated);
            }
            return lines.join("\n");
        });

        // A failed write must leave the original text available for a retry.
        for (const { question, replacement } of changes) {
            if (deleting) {
                this.questionList.splice(this.questionList.indexOf(question), 1);
            } else {
                question.questionText = QuestionText.create(
                    replacement,
                    question.questionText.textDirection,
                );
                question.hasChanged = false;
            }
        }
    }
}

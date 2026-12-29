import { Notice, TFile, Vault } from "obsidian";

import {
    OBSIDIAN_TAG_CHAR,
    SR_COMMENT_AND_WHITESPACE_FINDER,
    SR_METADATA_CALLOUT,
    YAML_FRONT_MATTER_REGEX,
} from "src/data/constants";
import { StorageType } from "src/data/data-store/base/data-store";
import { IFileModifier as IFileModifier } from "src/data/data-store/base/file-modifier";
import { SettingsUtil } from "src/data/settings";
import { t } from "src/lang/helpers";
import SRPlugin from "src/main";
import { escapeRegexString } from "src/utils/strings";

// TODO: Implement this for each data store

export class NoteDataFileModifier implements IFileModifier {
    private plugin: SRPlugin;

    constructor(plugin: SRPlugin) {
        this.plugin = plugin;
    }

    async migrateCommentsToCallouts(): Promise<void> {
        const files = this.plugin.app.vault.getMarkdownFiles();

        for (let i = 0; i < files.length; i++) {
            await this.migrateCommentsToCalloutsInFile(files[i], this.plugin.app.vault);
        }
    }

    async migrateCommentsToCalloutsInFile(file: TFile, vault: Vault): Promise<void> {
        await vault.process(file, (data) => {
            let newData = "";

            const srCommentWithinMetadataRegex = /^(.*?)\s*(<!--SR:!.*?-->)(.*)$/gm;
            const matches = data.matchAll(srCommentWithinMetadataRegex);
            let index = 0;

            for (const match of matches) {
                const [line, textBefore, srComment, textAfter] = match;
                const isInCallout = /^>\s*$/.test(textBefore);

                if (!isInCallout) {
                    const cardText = textBefore + textAfter;
                    const separator = cardText === "" ? "" : "\n";
                    const leadingNewline = match.index === 0 && cardText === "" ? "\n" : "";
                    const newText = `${leadingNewline}${cardText}${separator}${SR_METADATA_CALLOUT}\n> ${srComment}`;

                    if (match.index > index) {
                        newData += data.substring(index, match.index);
                    }

                    newData += newText;

                    index = match.index + line.length;
                }
            }

            if (index < data.length) {
                newData += data.substring(index);
            }

            return newData;
        });
    }

    migrateDataStore(_: StorageType): Promise<void> {
        // TODO: Implement this
        // switch (oldMode) {
        //     case StorageType.FOLDER:
        //     case StorageType.PLUGIN_DATA:
        //     default:

        //         // We don't need to migrate the data store if it is the same as the new mode
        // return Promise.resolve();
        // }
        return Promise.resolve();
    }

    /**
     * Deletes all note scheduling data from a markdown file.
     *
     * @param {Vault} vault - The vault to delete the scheduling data from.
     * @param {TFile} file - The file to delete the scheduling data from.
     */
    async removeSchedulingInfoInNotes(
        vault: Vault,
        file: TFile,
        deleteTags: boolean,
        tagsToDelete: string[] = [],
    ) {
        await this.plugin.app.fileManager.processFrontMatter(
            file,
            (frontmatter: Record<string, unknown>) => {
                delete frontmatter["sr-due"];

                delete frontmatter["sr-interval"];

                delete frontmatter["sr-ease"];
            },
        );

        if (deleteTags) {
            await this.removeTagsFromFile(vault, file, tagsToDelete);
        }
    }

    async removeTagsFromFile(vault: Vault, file: TFile, tagsToDelete: string[]) {
        await this.removeTagsFromFrontmatter(vault, file, tagsToDelete);

        const names = tagsToDelete
            .filter((tag) => tag.startsWith("#") && tag.length > 1)
            .map((tag) => escapeRegexString(tag.substring(1)));
        if (names.length === 0) return;

        // Code blocks and inline code are matched first so that they are kept as they are
        const regex = new RegExp(
            "(^[ \\t>]*(?:(?:[-*+]|\\d+[.)])[ \\t]+)?(`{3,}(?![^`\\n]*`)|~{3,})[\\s\\S]*?(?:\\n[ \\t>]*\\2|(?![\\s\\S]))|`[^`\\n]*`)" +
                `|(^|\\s)#(?:${names.join("|")})(?:/${OBSIDIAN_TAG_CHAR}*)?(?!${OBSIDIAN_TAG_CHAR})`,
            "gm",
        );
        await vault.process(file, (data) => {
            // Frontmatter is left to processFrontMatter
            const frontmatter = data.match(YAML_FRONT_MATTER_REGEX)?.[0] ?? "";
            const body = data.substring(frontmatter.length);
            return (
                frontmatter +
                body.replace(
                    regex,
                    (_, code: string | undefined, _fence, space: string | undefined) =>
                        code ?? space,
                )
            );
        });
    }

    async removeTagsFromFrontmatter(vault: Vault, file: TFile, tagsToDelete: string[]) {
        await this.plugin.app.fileManager.processFrontMatter(
            file,
            (frontmatter: Record<string, unknown>) => {
                const value: unknown = frontmatter["tags"];
                // Obsidian also accepts a single string, with tags separated by commas or spaces
                const tags: unknown = typeof value === "string" ? value.split(/[\s,]+/) : value;
                if (!Array.isArray(tags)) return;

                const keptTags = tags.filter(
                    (tag: unknown) =>
                        typeof tag !== "string" ||
                        !SettingsUtil.isTagInList(tagsToDelete, "#" + tag.replace(/^#/, "")),
                );
                if (keptTags.length !== tags.length) {
                    frontmatter["tags"] = keptTags;
                }
            },
        );
    }

    /**
     * Deletes all card scheduling data from a markdown file.
     *
     * @param {Vault} vault - The vault to delete the scheduling data from.
     * @param {TFile} file - The file to delete the scheduling data from.
     */
    async removeSchedulingInfoInCards(
        vault: Vault,
        file: TFile,
        deleteTags: boolean,
        tagsToDelete: string[] = [],
    ) {
        await vault.process(file, (data) => {
            return data.replace(SR_COMMENT_AND_WHITESPACE_FINDER, "");
        });

        if (deleteTags) {
            await this.removeTagsFromFile(vault, file, tagsToDelete);
        }
    }

    /**
     * Deletes all scheduling data from all markdown files in the vault.
     */
    async deleteAllSchedulingData(
        deleteTags: boolean,
        deckTagsToDelete: string[] = [],
        noteTagsToDelete: string[] = [],
    ) {
        const files = this.plugin.app.vault.getMarkdownFiles();

        for (let i = 0; i < files.length; i++) {
            await this.removeSchedulingInfoInNotes(
                this.plugin.app.vault,
                files[i],
                deleteTags,
                noteTagsToDelete,
            );
            await this.removeSchedulingInfoInCards(
                this.plugin.app.vault,
                files[i],
                deleteTags,
                deckTagsToDelete,
            );
        }

        new Notice(t("SCHEDULING_DATA_HAS_BEEN_DELETED"));
    }

    /**
     * Deletes all note scheduling data from all files in the vault.
     */
    async deleteAllSchedulingDataInNotes(deleteTags: boolean, tagsToDelete: string[] = []) {
        const files = this.plugin.app.vault.getMarkdownFiles();

        for (let i = 0; i < files.length; i++) {
            await this.removeSchedulingInfoInNotes(
                this.plugin.app.vault,
                files[i],
                deleteTags,
                tagsToDelete,
            );
        }

        new Notice(t("SCHEDULING_DATA_HAS_BEEN_DELETED"));
    }

    /**
     * Deletes all card scheduling data from all files in the vault.
     */
    async deleteAllSchedulingDataInCards(deleteTags: boolean, tagsToDelete: string[] = []) {
        const files = this.plugin.app.vault.getMarkdownFiles();

        for (let i = 0; i < files.length; i++) {
            await this.removeSchedulingInfoInCards(
                this.plugin.app.vault,
                files[i],
                deleteTags,
                tagsToDelete,
            );
        }

        new Notice(t("SCHEDULING_DATA_HAS_BEEN_DELETED"));
    }

    async deleteAllSchedulingDataOfCardsInNote(
        file: TFile,
        deleteTags: boolean,
        tagsToDelete: string[],
    ) {
        await this.removeSchedulingInfoInCards(
            this.plugin.app.vault,
            file,
            deleteTags,
            tagsToDelete,
        );

        new Notice(t("SCHEDULING_DATA_HAS_BEEN_DELETED"));
    }

    /**
     * Deletes all note scheduling data from all files in the vault.
     */
    async deleteNoteSchedulingDataInNote(file: TFile, deleteTags: boolean, tagsToDelete: string[]) {
        await this.removeSchedulingInfoInNotes(
            this.plugin.app.vault,
            file,
            deleteTags,
            tagsToDelete,
        );

        new Notice(t("SCHEDULING_DATA_HAS_BEEN_DELETED"));
    }
}

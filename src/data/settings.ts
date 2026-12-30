import { StorageType } from "src/data/data-store/base/data-store";
import { t } from "src/lang/helpers";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";
import type { Fsrs7FitRecord } from "src/scheduling/algorithms/fsrs/fitting/fsrs7-fitter";
import { pathMatchesPattern } from "src/utils/fs";

export interface SRSettings {
    // flashcards
    flashcardTags: string[];
    flashcardTagsToIgnore: string[];
    flashcardFoldersToIgnore: string[];
    convertFoldersToDecks: boolean;
    burySiblingCards: boolean;
    randomizeCardOrder: boolean | undefined;
    flashcardCardOrder: string;
    flashcardDeckOrder: string;
    convertClozePatternsToInputs: boolean;
    convertHighlightsToClozes: boolean;
    convertBoldTextToClozes: boolean;
    convertCurlyBracketsToClozes: boolean;
    clozePatterns: string[];
    singleLineCardSeparator: string;
    singleLineReversedCardSeparator: string;
    multilineCardSeparator: string;
    multilineReversedCardSeparator: string;
    multilineCardEndMarker: string;
    editLaterTag: string | undefined;
    // Reminder settings are intentionally limited to "when and how to nudge the user back
    // into review". They do not model richer calendar-style scheduling for reminder delivery.
    enableReviewReminders: boolean;
    reviewReminderIntervalMinutes: number;
    reviewReminderCheckOnStartup: boolean;
    reviewReminderMessage: string;
    reviewReminderAutoOpen: boolean;
    reviewReminderShowNotice: boolean;
    reviewReminderPlaySound: boolean;
    reviewReminderBounceDock: boolean;

    // notes
    enableNoteReviewPaneOnStartup: boolean;
    tagsToReview: string[];
    noteTagsToIgnore: string[];
    noteFoldersToIgnore: string[];
    openRandomNote: boolean;
    autoNextNote: boolean;
    disableFileMenuReviewOptions: boolean | undefined;
    showFileMenuReviewOptions: boolean;
    deleteTagsOnSchedulingDataDeletion: boolean;
    maxNDaysNotesReviewQueue: number;

    // UI preferences
    showRibbonIcon: undefined | boolean;
    showStatusBar: boolean;
    showCardStatusBarItem: boolean;
    showNoteStatusBarItem: boolean;
    initiallyExpandAllSubdecksInTree: boolean;
    showContextInCards: boolean;
    showIntervalInReviewButtons: boolean;
    flashcardHeightPercentage: number;
    flashcardWidthPercentage: number;
    flashcardHeightPercentageMobile: number;
    flashcardWidthPercentageMobile: number;
    flashcardAgainText: string;
    flashcardEasyText: string;
    flashcardGoodText: string;
    flashcardHardText: string;
    reviewButtonDelay: number;
    openViewInNewTabMobile: boolean;
    showDeleteButtonInCardView: boolean;
    showDeleteButtonInFileMenu: boolean;
    openViewInNewTab: boolean;
    useCustomHotkeys: boolean;
    useCalloutsForSchedulingComments: boolean;

    // algorithm
    algorithm: SRAlgorithmType;
    baseEase: number;
    lapsesIntervalChange: number;
    easyBonus: number;
    loadBalance: boolean;
    maximumInterval: number;
    maxLinkFactor: number;
    fsrsDesiredRetention: number;
    // null: the default weights
    fsrs7Weights: number[] | null;
    // Whether the FSRS-7 weights are fitted to the usage history
    fsrs7AutoFit: boolean;
    fsrs7LastFit: Fsrs7FitRecord | null;
    startOfDay: string;

    // storage
    dataStore: StorageType;
    cardCommentOnSameLine: boolean;
    scheduleDataVaultLocation: string;

    // usage history
    recordUsageHistory: boolean;
    // Empty: the "history" folder within the plugin's folder. Otherwise a folder path relative to the vault root.
    usageHistoryFolder: string;

    // logging
    showSchedulingDebugMessages: boolean;
    showParserDebugMessages: boolean;

    preferredDateFormatForNoteReviewQueue: string;
    preferredLocale: string;
}

export const DEFAULT_SETTINGS: SRSettings = {
    // flashcards
    flashcardTags: ["#flashcards"],
    flashcardTagsToIgnore: [],
    flashcardFoldersToIgnore: ["**/*.excalidraw.md"],
    convertFoldersToDecks: false,
    burySiblingCards: false,
    flashcardCardOrder: "DueFirstRandom",
    flashcardDeckOrder: "PrevDeckComplete_Sequential",
    convertClozePatternsToInputs: false,
    convertHighlightsToClozes: true,
    convertBoldTextToClozes: false,
    convertCurlyBracketsToClozes: false,
    clozePatterns: ["==[123;;]answer[;;hint]=="],
    singleLineCardSeparator: "::",
    singleLineReversedCardSeparator: ":::",
    multilineCardSeparator: "?",
    multilineReversedCardSeparator: "??",
    multilineCardEndMarker: "",
    editLaterTag: undefined,
    enableReviewReminders: false,
    reviewReminderIntervalMinutes: 5,
    reviewReminderCheckOnStartup: false,
    reviewReminderMessage: "",
    reviewReminderAutoOpen: true,
    reviewReminderShowNotice: true,
    reviewReminderPlaySound: true,
    reviewReminderBounceDock: true,
    randomizeCardOrder: undefined,

    // notes
    enableNoteReviewPaneOnStartup: true,
    tagsToReview: ["#review"],
    noteTagsToIgnore: [],
    noteFoldersToIgnore: ["**/*.excalidraw.md"],
    openRandomNote: false,
    autoNextNote: false,
    disableFileMenuReviewOptions: undefined,
    showFileMenuReviewOptions: true,
    deleteTagsOnSchedulingDataDeletion: false,
    maxNDaysNotesReviewQueue: 365,

    // UI settings
    showRibbonIcon: undefined,
    showStatusBar: true,
    showCardStatusBarItem: true,
    showNoteStatusBarItem: true,
    initiallyExpandAllSubdecksInTree: true,
    showContextInCards: true,
    showIntervalInReviewButtons: true,
    flashcardHeightPercentage: 60,
    flashcardWidthPercentage: 60,
    flashcardHeightPercentageMobile: 100,
    flashcardWidthPercentageMobile: 100,
    flashcardAgainText: t("AGAIN"),
    flashcardEasyText: t("EASY"),
    flashcardGoodText: t("GOOD"),
    flashcardHardText: t("HARD"),
    reviewButtonDelay: 0,
    showDeleteButtonInCardView: false,
    showDeleteButtonInFileMenu: false,
    openViewInNewTab: false,
    openViewInNewTabMobile: false,
    useCustomHotkeys: false,
    useCalloutsForSchedulingComments: false,

    // algorithm
    algorithm: SRAlgorithmType.SM_2_OSR,
    baseEase: 250,
    lapsesIntervalChange: 0.5,
    easyBonus: 1.3,
    loadBalance: true,
    maximumInterval: 36525,
    maxLinkFactor: 1.0,
    fsrsDesiredRetention: 0.9,
    fsrs7Weights: null,
    fsrs7AutoFit: true,
    fsrs7LastFit: null,
    startOfDay: "00:00:00",

    // storage
    dataStore: StorageType.NOTES,
    cardCommentOnSameLine: false,
    scheduleDataVaultLocation: "Spaced Repetition",

    // usage history
    recordUsageHistory: true,
    usageHistoryFolder: "",

    // logging
    showSchedulingDebugMessages: false,
    showParserDebugMessages: false,
    preferredDateFormatForNoteReviewQueue: "MMM DD YYYY",
    preferredLocale: "-",
};

export function isValidFsrsDesiredRetention(value: number): boolean {
    return Number.isFinite(value) && value > 0 && value < 1;
}

export function upgradeSettings(settings: SRSettings) {
    if (settings.showRibbonIcon) {
        settings.showRibbonIcon = DEFAULT_SETTINGS.showRibbonIcon;
    }

    if (
        settings.randomizeCardOrder !== null &&
        settings.randomizeCardOrder !== undefined &&
        (settings.flashcardCardOrder === null || settings.flashcardCardOrder === undefined) &&
        (settings.flashcardDeckOrder === null || settings.flashcardDeckOrder === undefined)
    ) {
        settings.flashcardCardOrder = settings.randomizeCardOrder
            ? "DueFirstRandom"
            : "DueFirstSequential";
        settings.flashcardDeckOrder = "PrevDeckComplete_Sequential";

        // After the upgrade, we don't need the old attribute any more
        settings.randomizeCardOrder = undefined;
    }

    if (settings.clozePatterns === null || settings.clozePatterns === undefined) {
        settings.clozePatterns = [];

        if (settings.convertHighlightsToClozes)
            settings.clozePatterns.push("==[123;;]answer[;;hint]==");

        if (settings.convertBoldTextToClozes)
            settings.clozePatterns.push("**[123;;]answer[;;hint]**");

        if (settings.convertCurlyBracketsToClozes)
            settings.clozePatterns.push("{{[123;;]answer[;;hint]}}");
    }

    if (settings.disableFileMenuReviewOptions !== undefined) {
        settings.disableFileMenuReviewOptions = undefined;
    }

    if (settings.editLaterTag) {
        settings.editLaterTag = undefined;
    }

    // One list used to ignore folders for both flashcards and notes
    if (
        (settings.flashcardFoldersToIgnore === null ||
            settings.flashcardFoldersToIgnore === undefined) &&
        settings.noteFoldersToIgnore
    ) {
        settings.flashcardFoldersToIgnore = [...settings.noteFoldersToIgnore];
    }

    if (
        settings.scheduleDataVaultLocation === null ||
        settings.scheduleDataVaultLocation === undefined ||
        settings.scheduleDataVaultLocation.trim() === ""
    ) {
        settings.scheduleDataVaultLocation = DEFAULT_SETTINGS.scheduleDataVaultLocation;
    }

    // Older versions accepted 100%, which ts-fsrs rejects during scheduler creation.
    if (!isValidFsrsDesiredRetention(settings.fsrsDesiredRetention)) {
        settings.fsrsDesiredRetention = DEFAULT_SETTINGS.fsrsDesiredRetention;
    }

    // Only published reminder settings are upgraded here. We deliberately do not preserve
    // unpublished draft field names from this feature branch, so the shipped schema stays clean.
    if (settings.enableReviewReminders === null || settings.enableReviewReminders === undefined) {
        settings.enableReviewReminders = DEFAULT_SETTINGS.enableReviewReminders;
    }

    if (
        settings.reviewReminderIntervalMinutes === null ||
        settings.reviewReminderIntervalMinutes === undefined ||
        settings.reviewReminderIntervalMinutes < 1
    ) {
        settings.reviewReminderIntervalMinutes = DEFAULT_SETTINGS.reviewReminderIntervalMinutes;
    }

    if (
        settings.reviewReminderCheckOnStartup === null ||
        settings.reviewReminderCheckOnStartup === undefined
    ) {
        settings.reviewReminderCheckOnStartup = DEFAULT_SETTINGS.reviewReminderCheckOnStartup;
    }

    if (settings.reviewReminderMessage === null || settings.reviewReminderMessage === undefined) {
        settings.reviewReminderMessage = DEFAULT_SETTINGS.reviewReminderMessage;
    }

    if (settings.reviewReminderAutoOpen === null || settings.reviewReminderAutoOpen === undefined) {
        settings.reviewReminderAutoOpen = DEFAULT_SETTINGS.reviewReminderAutoOpen;
    }

    if (
        settings.reviewReminderShowNotice === null ||
        settings.reviewReminderShowNotice === undefined
    ) {
        settings.reviewReminderShowNotice = DEFAULT_SETTINGS.reviewReminderShowNotice;
    }

    if (
        settings.reviewReminderPlaySound === null ||
        settings.reviewReminderPlaySound === undefined
    ) {
        settings.reviewReminderPlaySound = DEFAULT_SETTINGS.reviewReminderPlaySound;
    }

    if (
        settings.reviewReminderBounceDock === null ||
        settings.reviewReminderBounceDock === undefined
    ) {
        settings.reviewReminderBounceDock = DEFAULT_SETTINGS.reviewReminderBounceDock;
    }
}

export class SettingsUtil {
    static isFlashcardTag(settings: SRSettings, tag: string): boolean {
        return SettingsUtil.isTagInList(settings.flashcardTags, tag);
    }

    static isPathInFlashcardFoldersToIgnore(settings: SRSettings, path: string): boolean {
        return settings.flashcardFoldersToIgnore.some((folder) => pathMatchesPattern(path, folder));
    }

    static isPathInNoteFoldersToIgnore(settings: SRSettings, path: string): boolean {
        return settings.noteFoldersToIgnore.some((folder) => pathMatchesPattern(path, folder));
    }

    static isAnyTagANoteReviewTag(settings: SRSettings, tags: string[]): boolean {
        for (const tag of tags) {
            if (
                settings.tagsToReview.some((tagToReview) =>
                    this.isSubTagContainedInTag(tagToReview, tag),
                )
            ) {
                return true;
            }
        }
        return false;
    }

    static isAnyTagIgnoredForFlashcards(settings: SRSettings, tags: string[]): boolean {
        return tags.some((tag) => SettingsUtil.isTagInList(settings.flashcardTagsToIgnore, tag));
    }

    static isAnyTagIgnoredForNotes(settings: SRSettings, tags: string[]): boolean {
        return tags.some((tag) => SettingsUtil.isTagInList(settings.noteTagsToIgnore, tag));
    }

    // Given a list of tags, return the subset that is in settings.tagsToReview
    static filterForNoteReviewTag(settings: SRSettings, tags: string[]): string[] {
        const result: string[] = [];
        for (const tagToReview of settings.tagsToReview) {
            if (tags.some((tag) => this.isSubTagContainedInTag(tagToReview, tag))) {
                result.push(tagToReview);
            }
        }
        return result;
    }

    /**
     * Checks if the tag is in the tagList.
     *
     * @param tagList - The list of tags to check.
     * @param tag - The tag to check.
     * @param exactMatch - Whether to match the tag exactly or if it should be a sub tag.
     * @returns true if the tag is in the tagList, false otherwise.
     */
    public static isTagInList(
        tagList: string[],
        tag: string,
        exactMatch: boolean = false,
    ): boolean {
        // This should be true, if the tag is fully contained in a tag from the list
        for (const tagFromList of tagList) {
            if (exactMatch) {
                if (tagFromList === tag) {
                    // The tag from the list is the same as the current tag, so it is contained in it
                    return true;
                }
            } else {
                // In this case we need to look more in detail to see if the tag is fully contained in the tag from the list
                if (this.isSubTagContainedInTag(tagFromList, tag)) {
                    // The tag from the list is contained in the current tag, so it is contained in it
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Checks if the subTag is contained in the tag.
     *
     * @param tag - The tag to check.
     * @param subTag - The subTag to check.
     * @returns true if the subTag is contained in the tag, false otherwise.
     */
    public static isSubTagContainedInTag(tag: string, subTag: string): boolean {
        if (tag === subTag || subTag.startsWith(tag + "/")) {
            // The tag is the same as the sub tag, or the sub tag is contained in the tag
            return true;
        }
        return false;
    }
}

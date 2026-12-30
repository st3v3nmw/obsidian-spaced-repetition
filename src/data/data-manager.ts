import { Notice, TFile } from "obsidian";

import { OsrCore } from "src/data/core";
import { DataStore, StorageType } from "src/data/data-store/base/data-store";
import { DataStoreAlgorithm } from "src/data/data-store/base/data-store-algorithm";
import { NoteDataFileModifier } from "src/data/data-store/notes-data-store/note-data-file-modifier";
import { NoteDataStoreAlgorithmOsr } from "src/data/data-store/notes-data-store/note-data-store-algorithm-osr";
import { NotesDataStore } from "src/data/data-store/notes-data-store/notes-data-store";
import { Card } from "src/data/data-structures/card/card";
import { generateCardId } from "src/data/data-structures/card/card-id";
import { QuestionPostponementList } from "src/data/data-structures/card/questions/question-postponement-list";
import { TopicPath } from "src/data/data-structures/deck/topic-path";
import { ISRNoteTFile, SRNoteTFile } from "src/data/data-structures/file/note-file";
import { PluginData } from "src/data/plugin-data";
import { PluginDataManager } from "src/data/plugin-data-manager";
import { SettingsUtil, SRSettings } from "src/data/settings";
import { SettingsManager } from "src/data/settings-manager";
import { reviewResponseName } from "src/history/history-events";
import { t } from "src/lang/helpers";
import SRPlugin from "src/main";
import { Note } from "src/note/note";
import { NoteFileLoader } from "src/note/note-file-loader";
import { NoteReviewQueue } from "src/note/note-review-queue";
import { SRAlgorithmType } from "src/scheduling/algorithms/base/isr-algorithm";
import { ReviewResponse } from "src/scheduling/algorithms/base/repetition-item";
import { SRAlgorithm } from "src/scheduling/algorithms/base/sr-algorithm";
import { Fsrs7MemoryStates } from "src/scheduling/algorithms/fsrs/fitting/memory-states";
import { SrsAlgorithmFsrs } from "src/scheduling/algorithms/fsrs/sr-algorithm-fsrs";
import { ObsidianVaultNoteLinkInfoFinder } from "src/scheduling/algorithms/osr/obsidian-vault-notelink-info-finder";
import { SRAlgorithmOsr } from "src/scheduling/algorithms/osr/srs-algorithm-osr";

// Obsidian indexes a changed note within milliseconds
const REINDEX_TIMEOUT_MS = 1000;

/**
 * Manages all the data related systems of the Spaced Repetition plugin and exposes them to the other parts of the plugin.
 *
 * This includes the plugin data, the OSR app core, and the scheduling data repository.
 */
export class DataManager {
    private plugin: SRPlugin;
    public pluginDataManager: PluginDataManager; // TODO: Refactor so that the plugin data manager and the settings manager are separate from the data manager
    public settingsManager: SettingsManager; // TODO: Refactor so that the plugin data manager and the settings manager are separate from the data manager
    private _osrCore: OsrCore | null = null;
    private _syncLock = false;
    // Notes that Obsidian didn't index in time. Waiting for them again would delay every scan.
    private notesNotIndexed: Set<string> = new Set();

    constructor(
        plugin: SRPlugin,
        pluginDataManager: PluginDataManager,
        settingsManager: SettingsManager,
    ) {
        this.plugin = plugin;
        this.pluginDataManager = pluginDataManager;
        this.settingsManager = settingsManager;
    }

    /**
     * Checks if the data has been loaded.
     */
    isDataLoaded(): boolean {
        return this.pluginDataManager.isLoaded;
    }

    /**
     * Checks if the OSR app core has been loaded.
     */
    isOsrCoreLoaded(): boolean {
        return this._osrCore !== null;
    }

    // TODO: Remove once everything is migrated to the settings manager and plugin data manager
    get data(): PluginData {
        return this.pluginDataManager.pluginData;
    }

    set data(data: PluginData) {
        this.pluginDataManager.pluginData = data;
    }

    get osrCore(): OsrCore {
        if (this._osrCore === null) throw new Error("SR plugin or OSR core not initialized!!!");
        return this._osrCore;
    }

    set osrCore(osrCore: OsrCore) {
        this._osrCore = osrCore;
    }

    get syncLock(): boolean {
        return this._syncLock;
    }

    /**
     * Loads the plugin data from the data.json from the plugin's folder.
     */
    loadData(): void {
        this.setupDataStoreAndAlgorithmInstances(this.settingsManager.settings);
    }

    /**
     * Initializes the OSR app core.
     *
     * @param {NoteReviewQueue} noteReviewQueue - The note review queue.
     * @param {() => void} onOsrVaultDataChanged - A callback function that is called when the OSR vault data changes.
     * @returns {Promise<void>} - A promise that resolves when the OSR app core is initialized.
     */
    async initOSRCore(
        noteReviewQueue: NoteReviewQueue,
        onOsrVaultDataChanged: () => Promise<void>,
    ): Promise<void> {
        const questionPostponementList: QuestionPostponementList = new QuestionPostponementList(
            this.pluginDataManager,
            this.settingsManager.settings,
            this.pluginDataManager.pluginData.buryList,
        );
        await questionPostponementList.clearIfNewDay(this.pluginDataManager.pluginData);

        this.osrCore = new OsrCore(
            questionPostponementList,
            new ObsidianVaultNoteLinkInfoFinder(this.plugin.app.metadataCache),
            this.settingsManager.settings,
            onOsrVaultDataChanged,
            noteReviewQueue,
            this.plugin.getObsidianRtlSetting(),
        );
    }

    async loadVault(): Promise<void> {
        if (this._syncLock) {
            return;
        }
        this._syncLock = true;

        try {
            await this.whenNotesIndexed(REINDEX_TIMEOUT_MS);
            this.osrCore.loadInitialStateOfCore();

            const notes: TFile[] = this.plugin.app.vault.getMarkdownFiles();
            for (const noteFile of notes) {
                const file: SRNoteTFile = this.createSRNoteTFile(noteFile);
                await this.osrCore.processFile(file);
            }

            await this.osrCore.finalizeLoad();
        } finally {
            this._syncLock = false;
        }
    }

    /**
     * Waits until Obsidian has indexed all notes. A note that is not indexed yet looks like a note without tags, so a
     * scan would skip its cards. That is the case at startup, and for a moment after each change of a note, e.g. when a
     * review was just saved.
     *
     * @param {number} timeoutMs - How long to wait at most.
     */
    async whenNotesIndexed(timeoutMs: number): Promise<void> {
        const { vault, metadataCache } = this.plugin.app;
        const getMissing = (): TFile[] =>
            vault.getMarkdownFiles().filter((note) => {
                if (metadataCache.getFileCache(note)) {
                    this.notesNotIndexed.delete(note.path);
                    return false;
                }
                return !this.notesNotIndexed.has(note.path);
            });
        if (getMissing().length === 0) return;

        await new Promise<void>((resolve) => {
            const done = () => {
                refs.forEach((ref) => metadataCache.offref(ref));
                window.clearTimeout(timer);
                resolve();
            };
            const check = () => {
                if (getMissing().length === 0) done();
            };
            const refs = [metadataCache.on("changed", check), metadataCache.on("resolved", check)];
            const timer = window.setTimeout(() => {
                getMissing().forEach((note) => this.notesNotIndexed.add(note.path));
                done();
            }, timeoutMs);
        });
    }

    /**
     * Creates a SRNoteTFile object from a note file.
     *
     * @param {TFile} note - The note file.
     * @returns {SRNoteTFile} - The SRNoteTFile object.
     */
    createSRNoteTFile(note: TFile): SRNoteTFile {
        return new SRNoteTFile(
            this.plugin.app.vault,
            this.plugin.app.metadataCache,
            this.plugin.app.fileManager,
            note,
        );
    }

    /**
     * Sets up the data store and algorithm instances based on the settings.
     *
     * @param {SRSettings} settings - The settings object.
     */
    setupDataStoreAndAlgorithmInstances(settings: SRSettings) {
        switch (settings.dataStore) {
            case StorageType.NOTES:
                DataStore.instance = new NotesDataStore(
                    settings,
                    new NoteDataFileModifier(this.plugin),
                );
                DataStoreAlgorithm.instance = new NoteDataStoreAlgorithmOsr(settings);
                break;
        }

        // TODO: Move this to the scheduling manager once it is implemented
        SRAlgorithm.instance =
            settings.algorithm === SRAlgorithmType.FSRS
                ? new SrsAlgorithmFsrs(settings)
                : new SRAlgorithmOsr(settings);
        void this.plugin.fsrs7Fitter.update();
    }

    /**
     * Makes FSRS use the weights in the settings.
     *
     * @param {Fsrs7MemoryStates} memoryStates - The memory states of the cards for these weights.
     */
    applyFsrs7Weights(memoryStates: Fsrs7MemoryStates) {
        const algorithm = SRAlgorithm.getInstance();
        if (algorithm instanceof SrsAlgorithmFsrs)
            algorithm.configure(this.settingsManager.settings, memoryStates);
    }

    /**
     * Synchronizes the data with the Obsidian vault.
     *
     * @returns {Promise<void>} - A promise that resolves when the synchronization is complete.
     */
    async sync(): Promise<void> {
        if (this.osrCore === null) throw new Error("OSR app core not initialized!!!");
        if (this.syncLock) {
            return;
        }

        const now = window.moment(Date.now());
        this.osrCore.defaultTextDirection = this.plugin.getObsidianRtlSetting();

        await this.loadVault();

        if (this.settingsManager.settings.showSchedulingDebugMessages) {
            console.debug(`SR: ${t("DECKS")}`, this.osrCore.reviewableDeckTree);
            console.debug(
                "SR: " +
                    t("SYNC_TIME_TAKEN", {
                        t: Date.now() - now.valueOf(),
                    }),
            );
        }
    }

    /**
     * Loads a note from the Obsidian vault.
     *
     * @param {TFile} noteFile - The note file.
     * @returns {Promise<Note | null>} - A promise that resolves with the loaded note or null if not found.
     */
    async loadNote(noteFile: TFile): Promise<Note | null> {
        const loader: NoteFileLoader = new NoteFileLoader(
            this.settingsManager.settings,
            this._osrCore?.cardIdOwners,
        );
        const srFile: ISRNoteTFile = this.createSRNoteTFile(noteFile);
        const folderTopicPath: TopicPath = TopicPath.getFolderPathFromFilename(
            srFile,
            this.settingsManager.settings,
        );

        const note: Note | null = await loader.load(
            this.createSRNoteTFile(noteFile),
            this.plugin.getObsidianRtlSetting(),
            folderTopicPath,
        );
        await note?.saveChangesFromLoading(this.settingsManager.settings);
        return note;
    }

    /**
     * Unsuspends all suspended flashcards in a note and resyncs, so that they show up for review again.
     *
     * @param {TFile} noteFile - The note file.
     * @returns {Promise<number>} - The number of cards that were unsuspended.
     */
    async unsuspendCardsInNote(noteFile: TFile): Promise<number> {
        const note: Note | null = await this.loadNote(noteFile);
        if (note === null) throw new Error(`Could not load note: ${noteFile.path}`);

        const unsuspendedCards: Card[] = note.questionList.flatMap((question) =>
            question.cards.filter((card) => card.isSuspended),
        );
        const recorder = this.plugin.historyRecorder;
        if (recorder.enabled) {
            // Cards suspended before card ids existed don't have one yet. They get it with the same write.
            for (const card of unsuspendedCards) {
                if (card.id === null) {
                    card.id = generateCardId();
                    card.question.hasChanged = true;
                }
            }
        }

        const unsuspendedCount: number = note.unsuspendAllCards();
        if (unsuspendedCount !== unsuspendedCards.length) {
            throw new Error("unsuspendCardsInNote: unexpected number of unsuspended cards");
        }
        if (unsuspendedCount > 0) {
            await note.writeNoteFile(this.settingsManager.settings);
            if (recorder.enabled) {
                for (const card of unsuspendedCards) {
                    await recorder.record(
                        { type: "card_unsuspended", ...(await recorder.cardRef(card, null)) },
                        null,
                    );
                }
            }
            await this.sync();
        }
        return unsuspendedCount;
    }

    /**
     * Saves the review response for a note.
     *
     * @param {TFile} note - The note file.
     * @param {ReviewResponse} response - The review response.
     * @returns {Promise<void>} - A promise that resolves when the review response is saved.
     */
    async saveNoteReviewResponse(note: TFile, response: ReviewResponse): Promise<void> {
        if (this.osrCore === null) throw new Error("OSR app core not initialized!!!");
        if (this.plugin.nextNoteReviewHandler === null)
            throw new Error("Next note review handler not initialized!!!");

        const noteSrTFile: ISRNoteTFile = this.createSRNoteTFile(note);

        if (SettingsUtil.isPathInNoteFoldersToIgnore(this.settingsManager.settings, note.path)) {
            new Notice(t("NOTE_IN_IGNORED_FOLDER"));
            return;
        }

        const tags = noteSrTFile.getAllTagsFromCache();
        if (!SettingsUtil.isAnyTagANoteReviewTag(this.settingsManager.settings, tags)) {
            new Notice(t("PLEASE_TAG_NOTE"));
            return;
        }

        await this.osrCore.saveNoteReviewResponse(
            noteSrTFile,
            response,
            this.settingsManager.settings,
        );
        await this.plugin.historyRecorder.record(
            { type: "note_reviewed", notePath: note.path, response: reviewResponseName(response) },
            null,
        );

        new Notice(t("RESPONSE_RECEIVED"));

        if (this.settingsManager.settings.autoNextNote) {
            await this.plugin.nextNoteReviewHandler.autoReviewNextNote();
        }
    }

    /**
     * Saves the plugin data.
     *
     * @returns {Promise<void>} - A promise that resolves when the plugin data is saved.
     */
    async savePluginData(): Promise<void> {
        try {
            await this.pluginDataManager.savePluginData();
        } catch (error) {
            console.warn("DataManager: Error saving plugin data", error);
        }
    }
}

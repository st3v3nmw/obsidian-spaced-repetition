// Nederlands

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const nl: IBaseLocale = {
    ...en,
    language: "nl",
    languageName: "Nederlands",

    // Common
    SAVE: "Opslaan",
    CANCEL: "Annuleren",
    NO_INPUT: "Geen invoer opgegeven.",
    CONFIRM: "Confirm",
    CLOSE: "Sluiten",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "Stapel",
    DUE_CARDS: "Te beoordelen kaarten",
    DUE: "Due",
    NEW_CARDS: "Nieuwe kaarten",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "Totaal aantal kaarten",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "Moeilijk",
    GOOD: "Goed",
    EASY: "Gemakkelijk",
    SHOW_ANSWER: "Toon antwoord",
    AGAIN: "Again",

    // Card actions
    BACK: "Terug",
    SKIP: "Overslaan",
    EDIT_CARD: "Kaart bewerken",
    RESET_CARD_PROGRESS: "Voortgang van kaart resetten",
    CURRENT_EASE_HELP_TEXT: "Huidige Moeilijkheid: ",
    CURRENT_INTERVAL_HELP_TEXT: "Huidige Interval: ",
    CARD_GENERATED_FROM: "Gegenereerd van: ${notePath}",
    JUMP_TO: "Jump to card",
    JUMP_TO_AND_CLOSE: "Close and jump to card",
    OPEN_IN_BACKGROUND: "Open card in background",
    VIEW_CARD_INFO: "View Card Info",
    DELETE_CARD: "Delete Card",
    DELETE_CARD_CONFIRMATION:
        "This action cannot be undone and might alter your notes in unwanted ways. Are you sure you want to delete this card?",
    SUSPEND_CARD: "Suspend card",
    CARD_SUSPENDED:
        'Card suspended. It won\'t be shown again until you run "Unsuspend flashcards in this note" on its note.',
    NEW: "Nieuw",

    // Intervals and dates
    DAYS_STR_IVL: "${interval} dag(en)",
    MONTHS_STR_IVL: "${interval} maand(en)",
    YEARS_STR_IVL: "${interval} jaar",
    DAYS_STR_IVL_MOBILE: "${interval}d",
    MONTHS_STR_IVL_MOBILE: "${interval}m",
    YEARS_STR_IVL_MOBILE: "${interval}j",
    YESTERDAY: "Gisteren",
    TODAY: "Vandaag",
    TOMORROW: "Morgen",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "Open een notitie voor beoordeling",
    REVIEW_DIFFICULTY_FILE_MENU: "Beoordelen: ${difficulty}",
    NO_DECK_EXISTS: "Er bestaat geen stapel voor ${deckName}",
    ALL_CAUGHT_UP: "Je bent nu helemaal bij :D.",
    NOTES_REVIEW_QUEUE: "Notities beoordelingswachtrij",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Notitie",
    MONTH: "Maand",
    QUARTER: "Kwartaal",
    YEAR: "Jaar",
    LIFETIME: "Levensduur",
    FORECAST: "Voorspelling",
    FORECAST_DESC: "Het aantal kaarten dat in de toekomst aan de beurt is",
    SCHEDULED: "Gepland",
    DAYS: "Dagen",
    NUMBER_OF_CARDS: "Aantal kaarten",
    REVIEWS_PER_DAY: "Gemiddeld: ${avg} beoordelingen/dag",
    INTERVALS: "Intervallen",
    INTERVALS_DESC: "Vertragingen totdat beoordelingen opnieuw worden weergegeven",
    COUNT: "Aantal",
    INTERVALS_SUMMARY: "Gemiddeld interval: ${avg}, Langste interval: ${longest}",
    EASES: "Gemakken",
    EASES_SUMMARY: "Gemiddeld gemak: ${avgEase}",
    EASE: "Gemak",
    CARD_TYPES: "Kaarttypen",
    CARD_TYPES_DESC: "Dit omvat ook begraven kaarten, indien aanwezig",
    CARD_TYPE_NEW: "Nieuw",
    CARD_TYPE_YOUNG: "Jong",
    CARD_TYPE_MATURE: "Volwassen",
    CARD_TYPES_SUMMARY: "Totaal aantal kaarten: ${totalCardsCount}",
    SEARCH: "Zoeken",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "Beoordeel notitie als ${difficulty}",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "Selecteer een stapel om te stampen",
    REVIEW_ALL_CARDS: "Beoordeel flitskaarten van alle notities",
    REVIEW_NEW_CARDS: "Beoordeel nieuwe flitskaarten",
    REVIEW_CARDS_IN_NOTE: "Beoordeel flitskaarten in deze notitie",
    CRAM_CARDS_IN_NOTE: "Stamp flitskaarten in deze notitie",
    OPEN_REVIEW_QUEUE_VIEW: "Open notities beoordelingswachtrij in zijbalk",

    // Notices
    SYNC_TIME_TAKEN: "Synchronisatie duurde ${t}ms",
    NOTE_IN_IGNORED_FOLDER:
        "Notitie is opgeslagen in een genegeerde map (controleer instellingen).",
    PLEASE_TAG_NOTE: "Tag de notitie correct voor beoordeling (in instellingen).",
    RESPONSE_RECEIVED: "Reactie ontvangen.",

    // Status bar and views
    REVIEW_CARDS: "Beoordeel flitskaarten",
    REVIEW_REMINDER_NOTICE:
        "Flashcards are ready to review. Return to Obsidian to continue learning.",
    OPEN_DECK_FOR_REVIEW: "Open deck for review",

    // Deleting scheduling data
    DELETE_SCHEDULING_DATA_ALL: "Delete Scheduling Data",
    DELETE_SCHEDULING_DATA_ALL_DESC: "Delete scheduling data from all notes and flashcards.",
    DELETE: "Delete",
    CONFIRM_SCHEDULING_DATA_ALL_DELETION:
        "Are you sure you want to delete all scheduling data from your notes and flashcards? This action cannot be undone.",
    SCHEDULING_DATA_ALL_DELETION_IN_PROGRESS: "Scheduling data deletion in progress...",
    SCHEDULING_DATA_HAS_BEEN_DELETED:
        "Scheduling data has been deleted from all notes and flashcards.",
    DELETE_SCHEDULING_DATA_OF_CURRENT_CARD: "Delete card scheduling data?",
    CONFIRM_SCHEDULING_DATA_DELETION_OF_CURRENT_CARD:
        "Are you sure you want to delete the scheduling data from your current card? This action cannot be undone.",
    SCHEDULING_DATA_DELETION_IN_PROGRESS_OF_CURRENT_CARD: "Deleting the cards scheduling data...",
    DELETE_SCHEDULING_DATA_IN_NOTES: "Delete Scheduling Data in Notes",
    DELETE_SCHEDULING_DATA_IN_NOTES_DESC: "Delete scheduling data from all notes.",
    DELETE_SCHEDULING_DATA_IN_CARDS: "Delete Scheduling Data in Cards",
    DELETE_SCHEDULING_DATA_IN_CARDS_DESC: "Delete scheduling data from all cards.",
    CONFIRM_SCHEDULING_DATA_IN_NOTES_DELETION:
        "Are you sure you want to delete all scheduling data from your notes? This action cannot be undone.",
    CONFIRM_SCHEDULING_DATA_IN_CARDS_DELETION:
        "Are you sure you want to delete all scheduling data from your cards? This action cannot be undone.",
    SCHEDULING_DATA_IN_NOTES_DELETION_IN_PROGRESS: "Scheduling data deletion in progress...",
    SCHEDULING_DATA_IN_CARDS_DELETION_IN_PROGRESS: "Scheduling data deletion in progress...",
    DELETE_NOTE_SCHEDULING_DATA_IN_NOTE: "Delete note scheduling data in note",
    CONFIRM_NOTE_SCHEDULING_DATA_IN_NOTE_DELETION:
        "Are you sure you want to delete note scheduling data in this note?",
    NOTE_SCHEDULING_DATA_IN_NOTE_DELETION_IN_PROGRESS: "Deleting note scheduling data in note...",
    DELETE_SCHEDULING_DATA_OF_CARDS_IN_NOTE: "Delete scheduling data of cards in note",
    CONFIRM_SCHEDULING_DATA_OF_CARDS_IN_NOTE_DELETION:
        "Are you sure you want to delete scheduling data of cards in note?",
    SCHEDULING_DATA_OF_CARDS_IN_NOTE_DELETION_IN_PROGRESS:
        "Deleting scheduling data of cards in note...",
    DELETE_TAGS_WHEN_DELETING_SCHEDULING_DATA: "Delete tags when deleting scheduling data",
    DELETE_TAGS_WHEN_DELETING_SCHEDULING_DATA_DESC: "Delete tags when deleting scheduling data",

    // Settings: main page and tabs
    GROUP_CONTRIBUTING: "Bijdragen",
    CHECK_WIKI: 'Voor meer informatie, bekijk de <a href="${wikiUrl}">wiki</a>.',
    GITHUB_DISCUSSIONS:
        'Bezoek de <a href="${discussionsUrl}">discussies</a> sectie voor Q&A hulp, feedback, en algemene discussie.',
    GITHUB_ISSUES:
        'Meld een probleem <a href="${issuesUrl}">hier</a> als je een functieverzoek of een bugrapport hebt.',
    GITHUB_SOURCE_CODE:
        'De broncode van het project is beschikbaar op <a href="${githubProjectUrl}">GitHub</a>.',
    CODE_CONTRIBUTION_INFO:
        '<a href="${codeContributionUrl}">Hier</a> lees je hoe je code kunt bijdragen aan de plugin.',
    TRANSLATION_CONTRIBUTION_INFO:
        '<a href="${translationContributionUrl}">Hier</a> lees je hoe je de plugin in een andere taal kunt vertalen.',
    NOTES: "Notities",
    UI: "Gebruikersinterface",
    LOGGING: "Loggen",
    DISPLAY_SCHEDULING_DEBUG_INFO:
        "Toon de foutopsporingsinformatie van de planner op de ontwikkelaarsconsole",
    DISPLAY_PARSER_DEBUG_INFO:
        "Toon de foutopsporingsinformatie van de parser op de ontwikkelaarsconsole",
    SCHEDULING: "Plannen",
    HELP: "Help",
    STATS_TITLE: "Statistieken",
    SETTINGS_TAB_HEADING: "Settings",
    MAIN_SETTINGS_PAGE: "MAIN_SETTINGS",
    INFO: "Info",
    CHECK_ROADMAP: 'Check out the <a href="${roadMapUrl}">roadmap</a> for upcoming features.',
    CHECK_DEV_NEWS:
        'Check out the <a href="${devNewsUrl}">dev news</a> for the latest development news.',
    DATA_PAGE_NAME: "Data",
    DEFAULT_LOCALE_NAME: "- Obsidian's Default -",
    LANGUAGE_SETTINGS: "Language Settings",
    LANGUAGE_SETTINGS_DESC:
        "Select the language you want to use for the plugin interface. This will only fully take effect after restarting Obsidian.",
    DEBUG_LOG: "Debug Log",

    // Settings: flashcards
    GROUP_FLASHCARD_REVIEW: "Flitskaart Beoordeling",
    GROUP_FLASHCARD_SEPARATORS: "Flitskaart Scheidingstekens",
    FLASHCARD_TAGS: "Flitskaarttags",
    FLASHCARD_TAGS_DESC:
        "Voer tags in, gescheiden door spaties of nieuwe regels, bijvoorbeeld #flitskaarten #stapel2 #stapel3.",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "Converteer mappen naar stapels en substapels",
    CONVERT_FOLDERS_TO_DECKS_DESC: "Dit is een alternatief voor de optie flitskaarttags hierboven.",
    BURY_SIBLINGS_TILL_NEXT_DAY: "Begraaf de broer-/zuskaarten tot de volgende dag",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "Broer-/zuskaarten zijn kaarten die zijn gegenereerd uit dezelfde kaarttekst, bijvoorbeeld cloze-deleties",
    REVIEW_CARD_ORDER_WITHIN_DECK: "Volgorde van kaarten in een stapel tijdens herziening",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL:
        "Opeenvolgend binnen een stapel (Alle nieuwe kaarten eerst)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL:
        "Opeenvolgend binnen een stapel (Alle kaarten die aan de beurt zijn eerst)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "Willekeurig binnen een stapel (Alle nieuwe kaarten eerst)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM:
        "Willekeurig binnen een stapel (Alle kaarten die aan de beurt zijn eerst)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "Willekeurige kaart uit willekeurige stapel",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "Volgorde waarin stapels worden weergegeven tijdens herziening",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL:
        "Opeenvolgend (als alle kaarten in de vorige stapel zijn herzien)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM:
        "Willekeurig (als alle kaarten in de vorige stapel zijn herzien)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "Willekeurige kaart uit willekeurige stapel",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Converteer ==highlights== naar clozes",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        'Voeg de <code>${defaultPattern}</code> toe aan/verwijder deze uit uw "Cloze-patronen"',
    CONVERT_BOLD_TEXT_TO_CLOZES: "Converteer **vetgedrukte tekst** naar clozes",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        'Voeg de <code>${defaultPattern}</code> toe aan/verwijder deze uit uw "Cloze-patronen"',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Converteer {{accolades}} naar clozes",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        'Voeg de <code>${defaultPattern}</code> toe aan/verwijder deze uit uw "Cloze-patronen"',
    CLOZE_PATTERNS: "Cloze-patronen",
    CLOZE_PATTERNS_DESC:
        'Voer cloze-patronen in, gescheiden door nieuwe regels. Raadpleeg de <a href="${docsUrl}">wiki</a> voor meer informatie.',
    INLINE_CARDS_SEPARATOR: "Scheidingsteken voor inline flitskaarten",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "Houd er rekening mee dat u na het wijzigen hiervan handmatig alle flitskaarten die u al hebt, moet bewerken.",
    INLINE_REVERSED_CARDS_SEPARATOR: "Scheidingsteken voor inline omgekeerde flitskaarten",
    MULTILINE_CARDS_SEPARATOR: "Scheidingsteken voor meerregelige flitskaarten",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "Scheidingsteken voor meerregelige omgekeerde flitskaarten",
    MULTILINE_CARDS_END_MARKER:
        "Tekens die het einde van clozes en meerregelige flitskaarten aangeven",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "Notitiebeoordelingsvenster inschakelen bij opstarten",
    TAGS_TO_REVIEW: "Tags om te beoordelen",
    TAGS_TO_REVIEW_DESC:
        "Voer tags in, gescheiden door spaties of nieuwe regels, bijv. #review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "Open een willekeurige notitie voor beoordeling",
    OPEN_RANDOM_NOTE_DESC:
        "Wanneer u dit uitschakelt, worden notities geordend op belangrijkheid (PageRank).",
    AUTO_NEXT_NOTE: "Open automatisch de volgende notitie na een beoordeling",
    MAX_N_DAYS_REVIEW_QUEUE:
        "Maximum aantal dagen om weer te geven in het notitiebeoordelingspaneel",
    MIN_ONE_DAY: "Het aantal dagen moet minimaal 1 zijn.",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE: "Date format for note review queue",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE_DESC:
        'Date format for note review queue (see <a href="${docsUrl}">moment.js</a> for details). It only updates, once the note review queue is reopened.',

    // Settings: scheduling
    REVIEW_REMINDERS: "Review reminders",
    REVIEW_REMINDERS_DESC:
        "Periodically checks for new or due flashcards and reminds you when cards are ready to review.",
    REVIEW_REMINDER_CHECK_ON_STARTUP: "Check immediately on startup",
    REVIEW_REMINDER_CHECK_ON_STARTUP_DESC:
        "Runs one check when Obsidian startup layout is ready, without waiting for the first interval.",
    REVIEW_REMINDER_INTERVAL: "Reminder interval (minutes)",
    REVIEW_REMINDER_INTERVAL_DESC:
        "Checks every N minutes. Minimum 1 minute, maximum 1440 minutes.",
    REVIEW_REMINDER_INTERVAL_MIN_WARNING: "Reminder interval must be a number between 1 and 1440.",
    REVIEW_REMINDER_MESSAGE: "Reminder message",
    REVIEW_REMINDER_MESSAGE_DESC:
        "Optional custom message shown in the reminder notice. Leave empty to use the default message.",
    REVIEW_REMINDER_AUTO_OPEN: "Automatically open review",
    REVIEW_REMINDER_AUTO_OPEN_DESC:
        "When enabled, reminders open the existing flashcard review session directly.",
    REVIEW_REMINDER_SHOW_NOTICE: "Show notice when reminding",
    REVIEW_REMINDER_SHOW_NOTICE_DESC: "Displays a temporary notice when a review reminder fires.",
    REVIEW_REMINDER_PLAY_SOUND: "Play sound when reminding",
    REVIEW_REMINDER_PLAY_SOUND_DESC: "Plays a short alert sound when a review reminder fires.",
    REVIEW_REMINDER_BOUNCE_DOCK: "Bounce dock icon when reminding",
    REVIEW_REMINDER_BOUNCE_DOCK_DESC:
        "On desktop, bounces the dock icon when a review reminder fires.",
    ALGORITHM: "Algoritme",
    CHECK_ALGORITHM_WIKI:
        'Voor meer informatie, bekijk de <a href="${algoUrl}">algoritmedetails</a>.',
    SM2_OSR_VARIANT: "OSR's variant van SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "Basisgemak",
    BASE_EASE_DESC: "minimum = 130, bij voorkeur ongeveer 250.",
    BASE_EASE_MIN_WARNING: "Het basisgemak moet minimaal 130 zijn.",
    LAPSE_INTERVAL_CHANGE:
        "Intervalwijziging wanneer u een flitskaart/notitie als moeilijk beoordeelt",
    LAPSE_INTERVAL_CHANGE_DESC: "nieuwInterval = oudInterval * intervalWijziging / 100.",
    EASY_BONUS: "Gemakkelijk Bonus",
    EASY_BONUS_DESC:
        "De Gemakkelijk Bonus stelt u in staat het verschil in intervallen in te stellen tussen het beantwoorden van Goed en Gemakkelijk op een flitskaart/notitie (minimum = 100%).",
    EASY_BONUS_MIN_WARNING: "De Gemakkelijk Bonus moet minimaal 100 zijn.",
    LOAD_BALANCE: "Schakel load balancer in",
    LOAD_BALANCE_DESC: `Het interval wordt iets aangepast, zodat het aantal beoordelingen per dag consistenter is.
        Het is vergelijkbaar met Anki's fuzz, maar in plaats van willekeurig te zijn, kiest het de dag met het minste aantal beoordelingen.
        Het is uitgeschakeld voor kleine intervallen.`,
    MAX_INTERVAL: "Maximum interval in dagen",
    MAX_INTERVAL_DESC:
        "Hiermee kunt u een bovengrens voor het interval instellen (standaard = 100 jaar).",
    MAX_INTERVAL_MIN_WARNING: "Het maximale interval moet minimaal 1 dag zijn.",
    MAX_LINK_CONTRIB: "Maximale linkbijdrage",
    MAX_LINK_CONTRIB_DESC:
        "Maximale bijdrage van de gewogen gemak van gekoppelde notities aan het initiële gemak.",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Flitskaarten & Notities",
    OBSIDIAN_INTEGRATION: "Integratie in Obsidian",
    FLASHCARD_EASY_LABEL: "Gemakkelijk-knoptekst",
    FLASHCARD_GOOD_LABEL: "Goed-knoptekst",
    FLASHCARD_HARD_LABEL: "Moeilijk-knoptekst",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: 'Pas het label aan voor de "Gemakkelijk" knop',
    FLASHCARD_GOOD_DESC: 'Pas het label aan voor de "Goed" knop',
    FLASHCARD_HARD_DESC: 'Pas het label aan voor de "Moeilijk" knop',
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Vertraging knopindrukken (ms)",
    REVIEW_BUTTON_DELAY_DESC:
        "Voeg een vertraging toe aan de beoordelingsknoppen voordat ze opnieuw kunnen worden ingedrukt.",
    SHOW_CARD_CONTEXT: "Toon context in kaarten",
    SHOW_CARD_CONTEXT_DESC: "Bijv. Titel > Kop 1 > Subkop > ... > Subkop",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Toon volgende herzieningstijd in de beoordelingsknoppen",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Handig om te weten hoe ver in de toekomst je kaarten worden uitgesteld.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "Flitskaart hoogtepercentage",
    CARD_MODAL_SIZE_PERCENT_DESC:
        "Moet worden ingesteld op 100% op mobiel of als je zeer grote afbeeldingen hebt",
    CARD_MODAL_WIDTH_PERCENT: "Flitskaart breedtepercentage",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Convert cloze patterns to input fields",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Replace cloze patterns with input fields when reviewing cloze cards.",
    OPEN_IN_TAB: "Open in nieuw tabblad",
    OPEN_IN_TAB_DESC: "Schakel dit uit om de plugin in een modaal venster te openen",
    STATUS_BAR_SETTINGS: "Status Bar",
    SHOW_STATUS_BAR: "Statusbalk weergeven",
    SHOW_STATUS_BAR_DESC:
        "Schakel dit uit om de beoordelingsstatus van de flitskaart te verbergen in de statusbalk van Obsidian",
    SHOW_CARD_STATUS_BAR_ITEM: "Show card status bar item",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_NOTE_STATUS_BAR_ITEM: "Show note status bar item",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the note's review status in Obsidian's status bar",
    ENABLE_FILE_MENU_REVIEW_OPTIONS:
        "Schakel de beoordelingsopties in het bestandsmenu in (bijv. Beoordelen: Gemakkelijk, Goed, Moeilijk)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "Schakel deze optie uit om uw notities te beoordelen met behulp van de plugin-opdrachten en, indien gedefinieerd, de bijbehorende sneltoetsen voor opdrachten.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE: "Stapelstructuren: Vouw substapels aanvankelijk uit",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "Schakel dit uit om geneste stapels in dezelfde kaart samen te vouwen. Handig als je kaarten hebt die tot meerdere stapels in hetzelfde bestand behoren.",
    USE_CUSTOM_HOTKEYS: "Use custom hotkeys",
    USE_CUSTOM_HOTKEYS_DESC:
        "Enable custom hotkeys for the review cards commands. The default hotkeys wont be active after enabling this. Custom hotkeys can only be used when using the 'Open in new tab' option.",
    ENABLE_FILE_MENU_DELETE_BUTTON: "Enable file menu delete button",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Enables the delete button in the file menu for scheduling data",

    // Settings: data
    GROUP_DATA_STORAGE: "Opslag van planningsgegevens",
    GROUP_DATA_STORAGE_DESC: "Kies waar de planningsgegevens worden opgeslagen",
    PLUGIN_DATA_STORE_INFO:
        "Schedule data is stored in markdown files inside your vault (in the configured folder under Schedule Data). Note schedules are identified by a unique ID (sr-id) added to each note's frontmatter, so they survive renames and moves inside or outside Obsidian. Card schedules are keyed by a hash of the card text - editing a card's front side will reset its schedule.",
    MIGRATE_TO_PLUGIN_DATA: "Migrate scheduling data to plugin data?",
    CONFIRM_MIGRATE_TO_PLUGIN_DATA:
        "All <!--SR:...--> comments and sr-* frontmatter fields will be moved to markdown schedule files in the vault, and an sr-id field will be added to each note's frontmatter as a stable identifier. This may take a moment on large vaults. Do not edit notes until migration is complete.",
    MIGRATING_TO_PLUGIN_DATA: "Migrating scheduling data to plugin data...",
    MIGRATE_TO_NOTES: "Migrate scheduling data back to notes?",
    CONFIRM_MIGRATE_TO_NOTES:
        "All scheduling data will be written back as <!--SR:...--> comments and sr-* frontmatter fields. This may take a moment on large vaults. Do not edit notes until migration is complete.",
    MIGRATING_TO_NOTES: "Migrating scheduling data to notes...",
    INLINE_SCHEDULING_COMMENTS:
        "Planningsopmerking opslaan op dezelfde regel als de laatste regel van de flitskaart?",
    INLINE_SCHEDULING_COMMENTS_DESC:
        "Als u dit inschakelt, wordt de opmaak van de lijst niet verbroken door de HTML-opmerkingen.",
    STORE_IN_NOTES: "In de notities",
    GROUP_RESET_SETTINGS: "Reset settings",
    GROUP_RESET_SETTINGS_DESC: "Reset all settings to their default values",
    RESET_SETTINGS: "Reset settings",
    CONFIRM_RESET_SETTINGS: "Are you sure you want to reset all settings to their default values?",
    RESET_SETTINGS_CONFIRMATION: "Resetting all settings to their default values...",
    MIGRATE_TO_FOLDER: "Migrate to folder",
    CONFIRM_MIGRATE_TO_FOLDER: "Are you sure you want to migrate to folder storage?",
    MIGRATING_TO_FOLDER: "Migrating to folder storage...",
    USE_CALLOUTS_FOR_SCHEDULING_COMMENTS: "Use callouts for scheduling comments",
    USE_CALLOUTS_FOR_SCHEDULING_COMMENTS_DESC:
        "Use the sr metadata callout for scheduling comments instead of regular comments by default. This will hide away the scheduling comments in a callout which looks like an empty line in the editor.",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT_BUTTON: "Migrate",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT_DESC:
        "Migrating will put the scheduling comments into a sr metadata callout. This callout is designed to hide away the scheduling comments.",
    CONFIRM_MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT:
        "Migrating will modify all your cards. Please back them up first in case you want to revert the migration later or in case it breaks your cards because of a bug. Are you sure you want to migrate scheduling comments to sr metadata callouts?",
    MIGRATING_SCHEDULING_COMMENTS_TO_CALLOUT:
        "Migrating scheduling comments to sr metadata callouts...",
    MIGRATE_SCHEDULING_COMMENTS_TO_CALLOUT: "Migrate scheduling comments to sr metadata callout",

    // Settings: shared
    GROUP_TAGS_FOLDERS: "Tags & Mappen",
    FOLDERS_TO_IGNORE: "Mappen om te negeren",
    FOLDERS_TO_IGNORE_DESC:
        "Voer mappaden of globpatronen in op aparte regels, bijvoorbeeld Templates/Scripts of **/*.excalidraw.md.",
    FLASHCARDS: "Flitskaarten",
    RESET_DEFAULT: "Reset naar standaard",
    VALID_NUMBER_WARNING: "Geef een geldig getal op.",
};

export default nl;

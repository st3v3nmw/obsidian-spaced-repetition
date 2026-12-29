// čeština

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const cz: IBaseLocale = {
    ...en,
    language: "cz",
    languageName: "Čeština",

    // Common
    SAVE: "Save",
    CANCEL: "Cancel",
    NO_INPUT: "No input provided.",
    CONFIRM: "Confirm",
    CLOSE: "Uzavřené",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "Balíčky",
    DUE_CARDS: "Kartičky po termínu",
    DUE: "Due",
    NEW_CARDS: "Nové kartičky",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "Kartiček celkem",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "Těžké",
    GOOD: "Dobré",
    EASY: "Jednoduché",
    SHOW_ANSWER: "Ukázat odpověď",
    AGAIN: "Again",

    // Card actions
    BACK: "Back",
    SKIP: "Skip",
    EDIT_CARD: "Edit Card",
    RESET_CARD_PROGRESS: "Vynulovat pokrok kartičky",
    CURRENT_EASE_HELP_TEXT: "Current Ease: ",
    CURRENT_INTERVAL_HELP_TEXT: "Current Interval: ",
    CARD_GENERATED_FROM: "Generated from: ${notePath}",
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
    NEW: "Nové",

    // Intervals and dates
    DAYS_STR_IVL: "${interval} den/dní",
    MONTHS_STR_IVL: "${interval} měsíc(ů)",
    YEARS_STR_IVL: "${interval} rok(ů)",
    DAYS_STR_IVL_MOBILE: "${interval}d",
    MONTHS_STR_IVL_MOBILE: "${interval}m",
    YEARS_STR_IVL_MOBILE: "${interval}r",
    YESTERDAY: "Včera",
    TODAY: "Dnes",
    TOMORROW: "Zítra",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "Otevřít poznámku k revizi",
    REVIEW_DIFFICULTY_FILE_MENU: "Revize: ${difficulty}",
    NO_DECK_EXISTS: "Neexistuje žádný balíček pro ${deckName}",
    ALL_CAUGHT_UP: "Vše zrevidováno",
    NOTES_REVIEW_QUEUE: "Fronta poznámek k revizi",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Note",
    MONTH: "Měsíc",
    QUARTER: "Čtvrtletí",
    YEAR: "Rok",
    LIFETIME: "Celkově",
    FORECAST: "Předpověď",
    FORECAST_DESC: "Celkový počet kartiček, kterým vyprší termín",
    SCHEDULED: "Naplánováno",
    DAYS: "Dní",
    NUMBER_OF_CARDS: "Počet kartiček",
    REVIEWS_PER_DAY: "Průměr: ${avg} revize/den",
    INTERVALS: "Intervaly",
    INTERVALS_DESC: "Doba, za kterou bude znovu zobrazeno k revize",
    COUNT: "Počet",
    INTERVALS_SUMMARY: "Průměrný interval: ${avg}, Nejdelší interval: ${longest}",
    EASES: "Složitost",
    EASES_SUMMARY: "Průměrná složitost: ${avgEase}",
    EASE: "Ease",
    CARD_TYPES: "Typy kartiček",
    CARD_TYPES_DESC: "Obsahuje i odložené kartičky (pokud existují)",
    CARD_TYPE_NEW: "Nová",
    CARD_TYPE_YOUNG: "Mladá",
    CARD_TYPE_MATURE: "Dospělá",
    CARD_TYPES_SUMMARY: "Kartiček celkem: ${totalCardsCount}",
    SEARCH: "Search",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "Označit poznámku jako ${difficulty}",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "Select a deck to cram",
    REVIEW_ALL_CARDS: "Revidovat kartičky ve všech poznámkách",
    REVIEW_NEW_CARDS: "Revidovat nové kartičky",
    REVIEW_CARDS_IN_NOTE: "Revidovat kartičky v této poznámce.",
    CRAM_CARDS_IN_NOTE: "Cram kartičky v této poznámce.",
    OPEN_REVIEW_QUEUE_VIEW: "Open Notes Review Queue in sidebar",

    // Notices
    SYNC_TIME_TAKEN: "Synchronizace trvala ${t}ms",
    NOTE_IN_IGNORED_FOLDER: "Poznámka je uložena v ignorované složce (zkontrolujte nastavení).",
    PLEASE_TAG_NOTE: "Prosím označne poznámku odpovídajícím tagem pro revizi (v nastavení).",
    RESPONSE_RECEIVED: "Odpověď přijata.",

    // Status bar and views
    REVIEW_CARDS: "Poznámek k revizi",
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
    GROUP_CONTRIBUTING: "Contributing",
    CHECK_WIKI: 'Pro více informací jděte na <a href="${wikiUrl}">wiki</a>.',
    GITHUB_DISCUSSIONS:
        'Visit the <a href="${discussionsUrl}">discussions</a> section for Q&A help, feedback, and general discussion.',
    GITHUB_ISSUES:
        'Raise an issue <a href="${issuesUrl}">here</a> if you have a feature request or a bug report.',
    GITHUB_SOURCE_CODE:
        'The project\'s source code is available on <a href="${githubProjectUrl}">GitHub</a>.',
    CODE_CONTRIBUTION_INFO:
        '<a href="${codeContributionUrl}">Here\'s</a> how to contribute code to the plugin.',
    TRANSLATION_CONTRIBUTION_INFO:
        '<a href="${translationContributionUrl}">Here\'s</a> how to translate the plugin to another language.',
    NOTES: "Poznámky",
    UI: "Předvolby uživatelského rozhraní",
    LOGGING: "Zaznamenávám",
    DISPLAY_SCHEDULING_DEBUG_INFO: "Zobrazit informace pro ladění na vývojářské konzoli",
    DISPLAY_PARSER_DEBUG_INFO: "Show the parser's debugging information on the developer console",
    SCHEDULING: "Scheduling",
    HELP: "Help",
    STATS_TITLE: "Statistiky",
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
    GROUP_FLASHCARD_REVIEW: "Flashcard Review",
    GROUP_FLASHCARD_SEPARATORS: "Flashcard Separators",
    FLASHCARD_TAGS: "Tag pro kartičky",
    FLASHCARD_TAGS_DESC:
        "Zadete tagy oodělené mezerou nebo odřádkováním například. #kartičky #balíčke2 #balíček3.",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "Převést složky na balíčky a podbalíčky?",
    CONVERT_FOLDERS_TO_DECKS_DESC: "Toto je alternativa k tagům kartiček viz nastavení výše.",
    BURY_SIBLINGS_TILL_NEXT_DAY: "Odložit příbuzné kartičky na další den?",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "Příbuzné kartičky jsou kartičky generované z textu stejné poznámky například cloze smazání",
    REVIEW_CARD_ORDER_WITHIN_DECK: "Order cards in a deck are displayed during review",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL: "Sequentially within a deck (All new cards first)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL: "Sequentially within a deck (All due cards first)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "Randomly within a deck (All new cards first)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM: "Randomly within a deck (All due cards first)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "Random card from random deck",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "Order decks are displayed during review",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL:
        "Sequentially (once all cards in previous deck reviewed)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM:
        "Randomly (once all cards in previous deck reviewed)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "Random card from random deck",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Převést ==zvýraznění== na clozes?",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        'Přidat/odstranit <code>${defaultPattern}</code> z vašich "Cloze vzorů"',
    CONVERT_BOLD_TEXT_TO_CLOZES: "Převést **tučný text** na clozes?",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        'Přidat/odstranit <code>${defaultPattern}</code> z vašich "Cloze vzorů"',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Převést {{složené závorky}} na clozes?",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        'Přidat/odstranit <code>${defaultPattern}</code> z vašich "Cloze vzorů"',
    CLOZE_PATTERNS: "Cloze vzory",
    CLOZE_PATTERNS_DESC:
        'Zadejte cloze vzory oddělené odřádkováním. Check the <a href="${docsUrl}">wiki</a> for guidance.',
    INLINE_CARDS_SEPARATOR: "Oddělovač pro inline kartičky",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "Pozor. Jakmile toto změníte, budete muset ručně upravit všechny existující kartičky.",
    INLINE_REVERSED_CARDS_SEPARATOR: "Oddělovač pro otočené inline kartičky",
    MULTILINE_CARDS_SEPARATOR: "Oddělovač pro víceřádkové kartičky",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "Oddělovač pro víceřádkove otočené kartičky",
    MULTILINE_CARDS_END_MARKER: "Znaky označující konec clozes a víceřádkových flash karet",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "Enable note review pane on startup",
    TAGS_TO_REVIEW: "Tag pro revizi",
    TAGS_TO_REVIEW_DESC:
        "Zadejte tagy oddělené mezerami nebo odřádkováním například #review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "Otevřít náhodnou poznámku pro revizi",
    OPEN_RANDOM_NOTE_DESC: "Pokud toto vypnete, poznámky budou řazeny dle důležitosti (PageRank).",
    AUTO_NEXT_NOTE: "Otevřít automaticky další poznámku po dokončení revize",
    MAX_N_DAYS_REVIEW_QUEUE: "Maximální počet dní zobrazených v pravém panelu",
    MIN_ONE_DAY: "Počet dní musí být minimálně 1.",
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
    ALGORITHM: "Algoritmus",
    CHECK_ALGORITHM_WIKI: 'Pro více informací jděte na <a href="${algoUrl}">popis algoritmu</a>.',
    SM2_OSR_VARIANT: "OSR's variant of SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "Základní složitost",
    BASE_EASE_DESC: "minimum = 130, nejlépe přibližně 250.",
    BASE_EASE_MIN_WARNING: "Základní složitost musí být minimálně 130.",
    LAPSE_INTERVAL_CHANGE: "Změna intervalu pokud kartičku/poznámku označíte jako složitou",
    LAPSE_INTERVAL_CHANGE_DESC: "nový_inteval = starý_interval * změna_intevalu / 100.",
    EASY_BONUS: "Bonus pro jednoduché",
    EASY_BONUS_DESC:
        "Tento bonus umožňuje nastavit rozdíl intervalu mezi jednoduchými a dobrými kartičkami/poznámkami (minimum = 100%).",
    EASY_BONUS_MIN_WARNING: "Bonus pro jednoduchost musí být minimálně 100.",
    LOAD_BALANCE: "Enable load balancer",
    LOAD_BALANCE_DESC: `Slightly tweaks the interval so that the number of reviews per day is more consistent.
        It's like Anki's fuzz but instead of being random, it picks the day with the least amount of reviews.
        It's turned off for small intervals.`,
    MAX_INTERVAL: "Maximum interval in days",
    MAX_INTERVAL_DESC: "Umožňuje nastavit horní limit pro interval (defaultně = 100 let).",
    MAX_INTERVAL_MIN_WARNING: "Maximální interval musí být alespoň 1 den.",
    MAX_LINK_CONTRIB: "Maximální příspěvěk prolinkování",
    MAX_LINK_CONTRIB_DESC:
        "Maximální příspěvek vážené složitosti prolinkovaných poznámek použitý pro určení počáteční složitosti.",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Flashcards & Notes",
    OBSIDIAN_INTEGRATION: "Integration into Obsidian",
    FLASHCARD_EASY_LABEL: "Easy Button Text",
    FLASHCARD_GOOD_LABEL: "Good Button Text",
    FLASHCARD_HARD_LABEL: "Hard Button Text",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: 'Customize the label for the "Easy" Button',
    FLASHCARD_GOOD_DESC: 'Customize the label for the "Good" Button',
    FLASHCARD_HARD_DESC: 'Customize the label for the "Hard" Button',
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Button Press Delay (ms)",
    REVIEW_BUTTON_DELAY_DESC: "Add a delay to the review buttons before they can be pressed again.",
    SHOW_CARD_CONTEXT: "Ukázat kontext v kartičce?",
    SHOW_CARD_CONTEXT_DESC: "například Titulek > Nadpis1 > Podnadpis > ... > Podnadpis",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Show next review time in the review buttons",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Useful to know how far in the future your cards are being pushed.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "Výška kartiček v procentech",
    CARD_MODAL_SIZE_PERCENT_DESC:
        "Mělo by být nastaveno na 100% na mobilu nebo když používáte velké obrázky",
    CARD_MODAL_WIDTH_PERCENT: "Šířka kartiček v procentech",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Convert cloze patterns to input fields",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Replace cloze patterns with input fields when reviewing cloze cards.",
    OPEN_IN_TAB: "Open in new tab",
    OPEN_IN_TAB_DESC: "Turn this off to open the plugin in a modal window",
    STATUS_BAR_SETTINGS: "Status Bar",
    SHOW_STATUS_BAR: "Show status bar",
    SHOW_STATUS_BAR_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_CARD_STATUS_BAR_ITEM: "Show card status bar item",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_NOTE_STATUS_BAR_ITEM: "Show note status bar item",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the note's review status in Obsidian's status bar",
    ENABLE_FILE_MENU_REVIEW_OPTIONS:
        "Povolte možnosti revize v nabídce souboru (např. Revize: Jednoduché, Dobré, Těžké)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "Pokud v nabídce souboru zakážete možnosti revize, můžete své poznámky revidovat pomocí příkazů pluginu a, pokud jste je definovali, pomocí přiřazených klávesových zkratek.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE:
        "Stromy balíčky by měly být zpočátku zobrazeny jako rozbalené",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "Vypněte toto, chcete-li sbalit vnořené balíčky na stejné kartě. To je užitečné, pokud máte kartičky, které patří k mnoha balíčkům ve stejném souboru.",
    USE_CUSTOM_HOTKEYS: "Use custom hotkeys",
    USE_CUSTOM_HOTKEYS_DESC:
        "Enable custom hotkeys for the review cards commands. The default hotkeys wont be active after enabling this. Custom hotkeys can only be used when using the 'Open in new tab' option.",
    ENABLE_FILE_MENU_DELETE_BUTTON: "Enable file menu delete button",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Enables the delete button in the file menu for scheduling data",

    // Settings: data
    GROUP_DATA_STORAGE: "Storage of Scheduling Data",
    GROUP_DATA_STORAGE_DESC: "Choose where to store the scheduling data",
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
        "Uložit plánovací komentář na stejný řádek jako poslední položka kartičky?",
    INLINE_SCHEDULING_COMMENTS_DESC:
        "Zapnutí této volby způsobí, že HTML komentáře nebudou rozbíjet formátování listů.",
    STORE_IN_NOTES: "In the notes",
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
    GROUP_TAGS_FOLDERS: "Tags & Folders",
    FOLDERS_TO_IGNORE: "Ignorované složky",
    FOLDERS_TO_IGNORE_DESC:
        "Enter folder paths or glob patterns on separate lines e.g. Templates/Scripts or **/*.excalidraw.md.",
    FLASHCARDS: "Kartičky",
    RESET_DEFAULT: "Resetovat výchozí nastavení",
    VALID_NUMBER_WARNING: "Prosím zadejte validní číslo.",
};

export default cz;

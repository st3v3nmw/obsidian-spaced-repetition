// français

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const fr: IBaseLocale = {
    ...en,
    language: "fr",
    languageName: "Français",

    // Common
    SAVE: "Sauvegarder",
    CANCEL: "Annuler",
    NO_INPUT: "Pas de contenu.",
    CONFIRM: "Confirm",
    CLOSE: "Fermer",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "Paquets",
    DUE_CARDS: "Cartes dues",
    DUE: "Due",
    NEW_CARDS: "Nouvelles cartes",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "Total de cartes",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "Difficile",
    GOOD: "Correct",
    EASY: "Facile",
    SHOW_ANSWER: "Montrer la réponse",
    AGAIN: "Again",

    // Card actions
    BACK: "Précédent",
    SKIP: "Sauter",
    EDIT_CARD: "Modifier la carte",
    RESET_CARD_PROGRESS: "Remettre à zéro le niveau de cette carte",
    CURRENT_EASE_HELP_TEXT: "Facilité actuelle : ",
    CURRENT_INTERVAL_HELP_TEXT: "Intervalle actuel : ",
    CARD_GENERATED_FROM: "Généré depuis : ${notePath}",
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
    NEW: "Nouveau",

    // Intervals and dates
    DAYS_STR_IVL: "${interval} jour(s)",
    MONTHS_STR_IVL: "${interval} mois(s)",
    YEARS_STR_IVL: "${interval} an(s)",
    DAYS_STR_IVL_MOBILE: "${interval}j",
    MONTHS_STR_IVL_MOBILE: "${interval}m",
    YEARS_STR_IVL_MOBILE: "${interval}a",
    YESTERDAY: "Hier",
    TODAY: "Aujourd'hui",
    TOMORROW: "Demain",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "Ouvrir une note à apprendre",
    REVIEW_DIFFICULTY_FILE_MENU: "Apprentissage : ${difficulty}",
    NO_DECK_EXISTS: "Pas de paquet sous le nom ${deckName}",
    ALL_CAUGHT_UP: "Bravo, vous êtes à jour !",
    NOTES_REVIEW_QUEUE: "Cartes à apprendre",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Note",
    MONTH: "Mois",
    QUARTER: "Trimestre",
    YEAR: "Année",
    LIFETIME: "Toujours",
    FORECAST: "Prévisions",
    FORECAST_DESC: "Le nombre de cartes dues dans le futur",
    SCHEDULED: "Planifié",
    DAYS: "Jours",
    NUMBER_OF_CARDS: "Nombre de cartes",
    REVIEWS_PER_DAY: "Moyenne : ${avg} apprentissages / jour",
    INTERVALS: "Intervalles",
    INTERVALS_DESC: "Durée avant de remontrer une carte",
    COUNT: "Total",
    INTERVALS_SUMMARY: "Intervalle moyen : ${avg}. Intervalle maximum: ${longest}",
    EASES: "Facilité",
    EASES_SUMMARY: "Facilité moyenne : ${avgEase}",
    EASE: "Ease",
    CARD_TYPES: "Types de cartes",
    CARD_TYPES_DESC: "Ceci inclut les cartes enterrées, s'il y en a",
    CARD_TYPE_NEW: "Nouvelles",
    CARD_TYPE_YOUNG: "En cours d'apprentissage",
    CARD_TYPE_MATURE: "Matures",
    CARD_TYPES_SUMMARY: "Total de cartes : ${totalCardsCount}",
    SEARCH: "Search",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "Difficulté de la révision : ${difficulty}",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "Choisir un deck à réviser",
    REVIEW_ALL_CARDS: "Apprendre les flashcards dans toutes les notes",
    REVIEW_NEW_CARDS: "Apprendre les nouvelles flashcards",
    REVIEW_CARDS_IN_NOTE: "Apprendre les flashcards dans cette note",
    CRAM_CARDS_IN_NOTE: "Réviser les flashcards dans cette note",
    OPEN_REVIEW_QUEUE_VIEW:
        "Ouvrir la file d'attente des notes à apprendre dans la barre verticale",

    // Notices
    SYNC_TIME_TAKEN: "Synchronisé en ${t}ms",
    NOTE_IN_IGNORED_FOLDER: "La note est dans un dossier ignoré (voir paramètres).",
    PLEASE_TAG_NOTE: "Ajoutez le bon tag à la note pour l'apprendre (dans les paramètres).",
    RESPONSE_RECEIVED: "Réponse enregistrée.",

    // Status bar and views
    REVIEW_CARDS: "Apprendre les flashcards",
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
    GROUP_CONTRIBUTING: "Contribuer",
    CHECK_WIKI: 'Pour plus d\'informations, visitez le <a href="${wikiUrl}">wiki</a>.',
    GITHUB_DISCUSSIONS:
        'Visitez les <a href="${discussionsUrl}">discussions</a> pour des questions-réponses, des retours ou une discussion généraliste.',
    GITHUB_ISSUES:
        'Créez un ticket <a href="${issuesUrl}">sur GitHub</a> si vous trouvez un bug ou voulez demander une fonctionnalité.',
    GITHUB_SOURCE_CODE:
        'Code source du projet disponible sur <a href="${githubProjectUrl}">GitHub</a>',
    CODE_CONTRIBUTION_INFO:
        'Information sur les <a href="${codeContributionUrl}">contributions au code</a>',
    TRANSLATION_CONTRIBUTION_INFO:
        'Informations sur la <a href="${translationContributionUrl}">traduction du plugin</a> dans votre langue',
    NOTES: "Notes",
    UI: "User Interface",
    LOGGING: "Logging",
    DISPLAY_SCHEDULING_DEBUG_INFO:
        "Afficher les informations de débogage dans la console de développement",
    DISPLAY_PARSER_DEBUG_INFO:
        "Afficher les informations de débogage pour le parser dans la console de développement",
    SCHEDULING: "Scheduling",
    HELP: "Help",
    STATS_TITLE: "Statistiques",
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
    GROUP_FLASHCARD_REVIEW: "Apprentissage des flashcards",
    GROUP_FLASHCARD_SEPARATORS: "Séparateurs de flashcards",
    FLASHCARD_TAGS: "Tags des flashcards",
    FLASHCARD_TAGS_DESC:
        "Entrez les tags séparés par un espace ou une ligne i.e. #flashcards #paquet2 #paquet3.",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "Convertir les dossiers en paquets et sous-paquets ?",
    CONVERT_FOLDERS_TO_DECKS_DESC:
        "Ceci est une alternative aux tags de flashcards présentés ci-dessus.",
    BURY_SIBLINGS_TILL_NEXT_DAY: "Enterrer les cartes sœurs jusqu'au lendemain ?",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "Les cartes sœurs sont les cartes générées depuis le même texte, par exemple pour les textes à trous",
    REVIEW_CARD_ORDER_WITHIN_DECK: "Ordre d'affichage des cartes d'un paquet pendant les révisions",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL: "Dans l'ordre du paquet (Nouvelles cartes d'abord)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL: "Dans l'ordre du paquet (Cartes dues d'abord)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "Aléatoirement dans le paquet (Nouvelles cartes d'abord)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM: "Aléatoirement dans le paquet (Cartes dues d'abord)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "Carte au hasard dans un paquet au hasard",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "Ordre d'affichage des paquets pendant les révisions",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL:
        "Séquentiel (quand toutes les cartes du paquet précédent sont apprises)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM:
        "Aléatoire (quand toutes les cartes du paquet précédent sont apprises)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "Carte au hasard dans un paquet au hasard",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Convertir ==soulignages== en trous ?",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        'Ajouter/supprimer le <code>${defaultPattern}</code> de vos "Cloze Patterns"',
    CONVERT_BOLD_TEXT_TO_CLOZES: "Convertir **gras** en trous ?",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        'Ajouter/supprimer le <code>${defaultPattern}</code> de vos "Cloze Patterns"',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Convertir {{crochets}} en trous ?",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        'Ajouter/supprimer le <code>${defaultPattern}</code> de vos "Cloze Patterns"',
    CLOZE_PATTERNS: "Cloze Patterns",
    CLOZE_PATTERNS_DESC:
        'Enter cloze patterns separated by newlines. Check the <a href="${docsUrl}">wiki</a> for guidance.',
    INLINE_CARDS_SEPARATOR: "Séparateur pour flashcards en une ligne",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "Après avoir changé ce réglage, vous devrez manuellement mettre à jour toutes vos flashcards.",
    INLINE_REVERSED_CARDS_SEPARATOR: "Séparateur pour flashcards inversées en une ligne",
    MULTILINE_CARDS_SEPARATOR: "Séparateur pour flashcards en plusieurs lignes",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "Séparateur pour flashcards inversées en plusieurs lignes",
    MULTILINE_CARDS_END_MARKER:
        "Caractères de fin de textes à trous ou de flashcards en plusieurs lignes",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "Montrer le module d'apprentissage des notes au démarrage",
    TAGS_TO_REVIEW: "Tags à apprendre",
    TAGS_TO_REVIEW_DESC:
        "Entrez les tags séparés par un espace ou une ligne i.e. #review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "Ouvrir une note à apprendre au hasard",
    OPEN_RANDOM_NOTE_DESC:
        "Si vous désactivez cette option, les notes sont triées par importance (PageRank).",
    AUTO_NEXT_NOTE: "Ouvrir la prochaine note automatiquement après un apprentissage",
    MAX_N_DAYS_REVIEW_QUEUE: "Jours maximum affichés dans la barre de droite",
    MIN_ONE_DAY: "Le nombre de jours doit être au moins 1.",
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
    ALGORITHM: "Algorithme",
    CHECK_ALGORITHM_WIKI:
        "Pour en savoir plus, lisez l'<a href=\"${algoUrl}\">implémentation de l'algorithme</a>.",
    SM2_OSR_VARIANT: "OSR's variant of SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "Facilité de base",
    BASE_EASE_DESC: "minimum = 130, recommandé = vers 250.",
    BASE_EASE_MIN_WARNING: "La facilité de base doit être supérieure à 130.",
    LAPSE_INTERVAL_CHANGE:
        "Changement d'intervalle quand vous indiquez qu'une flashcard/note a été difficile",
    LAPSE_INTERVAL_CHANGE_DESC: "nouvelIntervalle = ancienIntervalle * changementIntervalle / 100.",
    EASY_BONUS: "Bonus Facile",
    EASY_BONUS_DESC:
        "Le bonus Facile vous permet d'augmenter l'intervalle entre une réponse Correct et une réponse Facile sur une flashcard/note (minimum = 100%).",
    EASY_BONUS_MIN_WARNING: "Le bonus Facile doit être au moins 100.",
    LOAD_BALANCE: "Enable load balancer",
    LOAD_BALANCE_DESC: `Slightly tweaks the interval so that the number of reviews per day is more consistent.
        It's like Anki's fuzz but instead of being random, it picks the day with the least amount of reviews.
        It's turned off for small intervals.`,
    MAX_INTERVAL: "Intervalle maximum (en jours)",
    MAX_INTERVAL_DESC:
        "Vous permet de mettre une limite maximale sur l'intervalle (par défaut, 100 ans).",
    MAX_INTERVAL_MIN_WARNING: "L'intervalle maximum doit être au moins 1 jour.",
    MAX_LINK_CONTRIB: "Contribution maximum des liens",
    MAX_LINK_CONTRIB_DESC:
        "Contribution maximum de la facilité pondérée des notes liées à la facilité initiale.",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Flashcards & Notes",
    OBSIDIAN_INTEGRATION: "Integration into Obsidian",
    FLASHCARD_EASY_LABEL: "Bouton Facile",
    FLASHCARD_GOOD_LABEL: "Bouton Correct",
    FLASHCARD_HARD_LABEL: "Bouton Difficile",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: "Changez le texte du bouton Facile",
    FLASHCARD_GOOD_DESC: "Changez le texte du bouton Correct",
    FLASHCARD_HARD_DESC: "Changez le texte du bouton Difficile",
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Button Press Delay (ms)",
    REVIEW_BUTTON_DELAY_DESC: "Add a delay to the review buttons before they can be pressed again.",
    SHOW_CARD_CONTEXT: "Montrer le contexte dans les cartes ?",
    SHOW_CARD_CONTEXT_DESC: "ex. Titre de la note > Titre 1 > Sous-titre > ... > Sous-titre",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Show next review time in the review buttons",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Useful to know how far in the future your cards are being pushed.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "Pourcentage de hauteur de la flashcard",
    CARD_MODAL_SIZE_PERCENT_DESC: "Devrait être 100% sur mobile ou en cas de grandes images",
    CARD_MODAL_WIDTH_PERCENT: "Pourcentage de largeur de la flashcard",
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
        "Enable the review options in the file menu (e.g. Review: Easy, Good, Hard)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "If you disable the review options in the file menu, you can review your notes using the plugin commands and, if you defined them, the associated command hotkeys.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE:
        "Les dossiers de paquets devraient initialement tous être ouverts",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "Désactivez pour réduire les paquets dans la même carte. Ce réglage est utile si vous avez des cartes qui appartiennent à beaucoup de paquets à la fois.",
    USE_CUSTOM_HOTKEYS: "Use custom hotkeys",
    USE_CUSTOM_HOTKEYS_DESC:
        "Enable custom hotkeys for the review cards commands. The default hotkeys wont be active after enabling this. Custom hotkeys can only be used when using the 'Open in new tab' option.",
    ENABLE_FILE_MENU_DELETE_BUTTON: "Enable file menu delete button",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Enables the delete button in the file menu for scheduling data",

    // Settings: data
    GROUP_DATA_STORAGE: "Stockage des informations de planification",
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
        "Sauvegarder le commentaire de planification dans la dernière ligne de la flashcard ?",
    INLINE_SCHEDULING_COMMENTS_DESC:
        "Activer ceci empêche les commentaires HTML de casser la mise en page des listes.",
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
    GROUP_TAGS_FOLDERS: "Tags & Dossiers",
    FOLDERS_TO_IGNORE: "Dossiers à ignorer",
    FOLDERS_TO_IGNORE_DESC:
        "Enter folder paths or glob patterns on separate lines e.g. Templates/Scripts or **/*.excalidraw.md.",
    FLASHCARDS: "Flashcards",
    RESET_DEFAULT: "Réinitialiser les paramètres",
    VALID_NUMBER_WARNING: "Entrez un nombre valide.",
};

export default fr;

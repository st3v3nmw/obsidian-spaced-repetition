// Ukrainian

// https://github.com/kratiuk

// Слава захисникам та захисницям України! 🇺🇦
import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const uk: IBaseLocale = {
    ...en,
    language: "uk",
    languageName: "Українська",

    // Common
    SAVE: "Зберегти",
    CANCEL: "Скасувати",
    NO_INPUT: "Дані не введено.",
    CONFIRM: "Confirm",
    CLOSE: "Закрити",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "Колоди карток",
    DUE_CARDS: "Картки до повторення",
    DUE: "Due",
    NEW_CARDS: "Нові картки",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "Усього карток",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "Важко",
    GOOD: "Добре",
    EASY: "Легко",
    SHOW_ANSWER: "Показати відповідь",
    AGAIN: "Again",

    // Card actions
    BACK: "Назад",
    SKIP: "Пропустити",
    EDIT_CARD: "Редагувати картку",
    RESET_CARD_PROGRESS: "Скинути прогрес картки",
    CURRENT_EASE_HELP_TEXT: "Поточний коефіцієнт легкості: ",
    CURRENT_INTERVAL_HELP_TEXT: "Поточний інтервал: ",
    CARD_GENERATED_FROM: "Створено з: ${notePath}",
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
    NEW: "Нові",

    // Intervals and dates
    DAYS_STR_IVL: "${interval} дн.",
    MONTHS_STR_IVL: "${interval} міс.",
    YEARS_STR_IVL: "${interval} р.",
    DAYS_STR_IVL_MOBILE: "${interval}д",
    MONTHS_STR_IVL_MOBILE: "${interval}м",
    YEARS_STR_IVL_MOBILE: "${interval}р",
    YESTERDAY: "Вчора",
    TODAY: "Сьогодні",
    TOMORROW: "Завтра",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "Відкрити нотатку для повторення",
    REVIEW_DIFFICULTY_FILE_MENU: "Повторити: ${difficulty}",
    NO_DECK_EXISTS: "Колоди «${deckName}» не існує",
    ALL_CAUGHT_UP: "Чудово! Усі картки повторено :D",
    NOTES_REVIEW_QUEUE: "Черга повторення нотаток",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Нотатка",
    MONTH: "Місяць",
    QUARTER: "Квартал",
    YEAR: "Рік",
    LIFETIME: "За весь час",
    FORECAST: "Прогноз",
    FORECAST_DESC: "Кількість карток, що будуть до повторення в майбутньому",
    SCHEDULED: "Заплановано",
    DAYS: "Дні",
    NUMBER_OF_CARDS: "Кількість карток",
    REVIEWS_PER_DAY: "Середнє: ${avg} повторень/день",
    INTERVALS: "Інтервали",
    INTERVALS_DESC: "Затримки, після яких повторення показуються знову",
    COUNT: "Кількість",
    INTERVALS_SUMMARY: "Середній інтервал: ${avg}, найдовший інтервал: ${longest}",
    EASES: "Коефіцієнти легкості",
    EASES_SUMMARY: "Середній коефіцієнт легкості: ${avgEase}",
    EASE: "Легкість",
    CARD_TYPES: "Типи карток",
    CARD_TYPES_DESC: "Включає також відкладені картки, якщо є",
    CARD_TYPE_NEW: "Нові",
    CARD_TYPE_YOUNG: "Молоді",
    CARD_TYPE_MATURE: "Зрілі",
    CARD_TYPES_SUMMARY: "Усього карток: ${totalCardsCount}",
    SEARCH: "Пошук",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "Повторити нотатку як ${difficulty}",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "Вибрати колоду для інтенсивного повторення",
    REVIEW_ALL_CARDS: "Повторити картки з усіх нотаток",
    REVIEW_NEW_CARDS: "Повторити нові картки",
    REVIEW_CARDS_IN_NOTE: "Повторити картки в цій нотатці",
    CRAM_CARDS_IN_NOTE: "Повторити картки цієї нотатки",
    OPEN_REVIEW_QUEUE_VIEW: "Відкрити чергу повторення карток у бічній панелі",

    // Notices
    SYNC_TIME_TAKEN: "Синхронізація: ${t} мс",
    NOTE_IN_IGNORED_FOLDER: "Нотатку збережено в проігнорованій теці (перевірте налаштування).",
    PLEASE_TAG_NOTE:
        "Будь ласка, позначте нотатку відповідними тегами для повторення (у налаштуваннях).",
    RESPONSE_RECEIVED: "Відповідь отримано.",

    // Status bar and views
    REVIEW_CARDS: "Повторити картки",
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
    GROUP_CONTRIBUTING: "Внесок у проєкт",
    CHECK_WIKI: 'Для докладнішої інформації перегляньте <a href="${wikiUrl}">wiki</a>.',
    GITHUB_DISCUSSIONS:
        'Відвідайте розділ <a href="${discussionsUrl}">discussions</a> для запитань і відповідей, відгуків та загального обговорення.',
    GITHUB_ISSUES:
        'Створіть звернення <a href="${issuesUrl}">тут</a>, якщо маєте запит на функцію або повідомлення про помилку.',
    GITHUB_SOURCE_CODE:
        'Вихідний код проєкту доступний на <a href="${githubProjectUrl}">GitHub</a>.',
    CODE_CONTRIBUTION_INFO:
        '<a href="${codeContributionUrl}">Ось</a> як зробити внесок у код плагіна.',
    TRANSLATION_CONTRIBUTION_INFO:
        '<a href="${translationContributionUrl}">Ось</a> як перекласти плагін на іншу мову.',
    NOTES: "Нотатки",
    UI: "Інтерфейс",
    LOGGING: "Журналювання",
    DISPLAY_SCHEDULING_DEBUG_INFO:
        "Показувати налагоджувальну інформацію планувальника в консолі розробника",
    DISPLAY_PARSER_DEBUG_INFO: "Показувати налагоджувальну інформацію парсера в консолі розробника",
    SCHEDULING: "Планування",
    HELP: "Довідка",
    STATS_TITLE: "Статистика",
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
    GROUP_FLASHCARD_REVIEW: "Повторення карток",
    GROUP_FLASHCARD_SEPARATORS: "Роздільники карток",
    FLASHCARD_TAGS: "Теги карток",
    FLASHCARD_TAGS_DESC:
        "Введіть теги, розділені пробілами або новими рядками (напр. #flashcards #deck2 #deck3).",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "Перетворювати теки на колоди",
    CONVERT_FOLDERS_TO_DECKS_DESC: "Це альтернативний варіант до тегів карток вище.",
    BURY_SIBLINGS_TILL_NEXT_DAY: "Відкладати споріднені картки до наступного дня",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "Споріднені — це картки, створені з одного й того самого тексту, напр. cloze-вилучення",
    REVIEW_CARD_ORDER_WITHIN_DECK: "Порядок карток у колоді",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL: "Послідовно в межах колоди (спочатку всі нові картки)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL:
        "Послідовно в межах колоди (спочатку всі до повторення)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "Випадково в межах колоди (спочатку всі нові картки)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM: "Випадково в межах колоди (спочатку всі до повторення)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "Випадкова картка з випадкової колоди",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "Порядок відображення колод під час повторення",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL:
        "Послідовно (після завершення повторення всіх карток у попередній колоді)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM:
        "Випадково (після завершення повторення всіх карток у попередній колоді)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "Випадкова картка з випадкової колоди",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Перетворювати ==виділення== на cloze",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        "Додайте/видаліть <code>${defaultPattern}</code> у ваших cloze-шаблонах",
    CONVERT_BOLD_TEXT_TO_CLOZES: "Перетворювати **жирний текст** на cloze",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        "Додайте/видаліть <code>${defaultPattern}</code> у ваших cloze-шаблонах",
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Перетворювати {{фігурні дужки}} на cloze",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        "Додайте/видаліть <code>${defaultPattern}</code> у ваших cloze-шаблонах",
    CLOZE_PATTERNS: "Cloze-шаблони",
    CLOZE_PATTERNS_DESC:
        'Введіть cloze-шаблони, розділені новими рядками. Перегляньте <a href="${docsUrl}">wiki</a> для довідки.',
    INLINE_CARDS_SEPARATOR: "Роздільник для рядкових карток",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "Після зміни цього параметра потрібно вручну відредагувати всі наявні картки.",
    INLINE_REVERSED_CARDS_SEPARATOR: "Роздільник для рядкових двобічних карток",
    MULTILINE_CARDS_SEPARATOR: "Роздільник для багаторядкових карток",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "Роздільник для багаторядкових двобічних карток",
    MULTILINE_CARDS_END_MARKER: "Символи, що позначають кінець cloze та багаторядкових карток",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "Увімкнути панель повторення нотаток під час запуску",
    TAGS_TO_REVIEW: "Теги для повторення",
    TAGS_TO_REVIEW_DESC:
        "Введіть теги, розділені пробілами або новими рядками, напр. #review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "Відкрити випадкову нотатку для повторення",
    OPEN_RANDOM_NOTE_DESC: "Коли вимкнено, нотатки впорядковуються за важливістю (PageRank).",
    AUTO_NEXT_NOTE: "Автоматично відкривати наступну нотатку після повторення",
    MAX_N_DAYS_REVIEW_QUEUE: "Максимальна кількість днів у панелі повторення нотаток",
    MIN_ONE_DAY: "Кількість днів має бути щонайменше 1.",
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
    ALGORITHM: "Алгоритм",
    CHECK_ALGORITHM_WIKI:
        'Для докладнішої інформації перегляньте <a href="${algoUrl}">деталі алгоритму</a>.',
    SM2_OSR_VARIANT: "Варіант SM-2 від OSR",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "Базова легкість",
    BASE_EASE_DESC: "мінімум = 130, бажано приблизно 250.",
    BASE_EASE_MIN_WARNING: "Базова легкість має бути щонайменше 130.",
    LAPSE_INTERVAL_CHANGE: "Зміна інтервалу при відповіді «Важко» для картки/нотатки",
    LAPSE_INTERVAL_CHANGE_DESC: "новий інтервал = старий інтервал × зміна інтервалу / 100.",
    EASY_BONUS: "Бонус «Легко»",
    EASY_BONUS_DESC:
        "Бонус «Легко» дає змогу задати різницю інтервалів між відповідями «Добре» і «Легко» для картки/нотатки (мінімум = 100%).",
    EASY_BONUS_MIN_WARNING: "Бонус «Легко» має бути щонайменше 100.",
    LOAD_BALANCE: "Увімкнути балансування навантаження",
    LOAD_BALANCE_DESC: `Незначно коригує інтервал, щоб кількість повторень на день була більш рівномірною.
        Це як fuzz в Anki, але замість випадковості обирається день з найменшою кількістю повторень.
        Для коротких інтервалів вимкнено.`,
    MAX_INTERVAL: "Максимальний інтервал у днях",
    MAX_INTERVAL_DESC: "Дозволяє встановити верхню межу інтервалу (типово = 100 років).",
    MAX_INTERVAL_MIN_WARNING: "Максимальний інтервал має бути щонайменше 1 день.",
    MAX_LINK_CONTRIB: "Максимальний внесок посилань",
    MAX_LINK_CONTRIB_DESC:
        "Максимальний внесок зваженої легкості пов'язаних нотаток у початкову легкість.",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Картки та нотатки",
    OBSIDIAN_INTEGRATION: "Інтеграція з Obsidian",
    FLASHCARD_EASY_LABEL: "Текст кнопки «Легко»",
    FLASHCARD_GOOD_LABEL: "Текст кнопки «Добре»",
    FLASHCARD_HARD_LABEL: "Текст кнопки «Важко»",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: "Налаштуйте підпис для кнопки «Легко»",
    FLASHCARD_GOOD_DESC: "Налаштуйте підпис для кнопки «Добре»",
    FLASHCARD_HARD_DESC: "Налаштуйте підпис для кнопки «Важко»",
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Затримка натискання кнопки (мс)",
    REVIEW_BUTTON_DELAY_DESC:
        "Додайте затримку до кнопок повторення, перш ніж їх можна буде натиснути знову.",
    SHOW_CARD_CONTEXT: "Показувати контекст у картках",
    SHOW_CARD_CONTEXT_DESC: "напр. Назва > Заголовок 1 > Підзаголовок > ... > Підзаголовок",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Показувати час до наступного повторення на кнопках",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Корисно знати, наскільки далеко в майбутнє відсуваються ваші картки.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "Відсоток висоти картки",
    CARD_MODAL_SIZE_PERCENT_DESC:
        "Для мобільних або якщо маєте дуже великі зображення, встановіть 100%",
    CARD_MODAL_WIDTH_PERCENT: "Відсоток ширини картки",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Convert cloze patterns to input fields",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Replace cloze patterns with input fields when reviewing cloze cards.",
    OPEN_IN_TAB: "Відкрити в новій вкладці",
    OPEN_IN_TAB_DESC: "Вимкніть, щоб відкривати плагін у модальному вікні",
    STATUS_BAR_SETTINGS: "Status Bar",
    SHOW_STATUS_BAR: "Показувати рядок стану",
    SHOW_STATUS_BAR_DESC: "Вимкніть, щоб приховати стан повторення карток у рядку стану Obsidian",
    SHOW_CARD_STATUS_BAR_ITEM: "Show card status bar item",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_NOTE_STATUS_BAR_ITEM: "Show note status bar item",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the note's review status in Obsidian's status bar",
    ENABLE_FILE_MENU_REVIEW_OPTIONS:
        "Увімкнути параметри повторення в меню файлу (напр. Повторити: Легко, Добре, Важко)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "Якщо вимкнути параметри повторення в меню файлу, ви зможете повторювати нотатки за допомогою команд плагіна та, якщо налаштовані, відповідних гарячих клавіш.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE: "Дерево колод спочатку має бути розгорнутим",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "Вимкніть, щоб згорнути вкладені колоди в тій самій картці. Корисно, якщо ваші картки належать до багатьох колод в одному файлі.",
    USE_CUSTOM_HOTKEYS: "Use custom hotkeys",
    USE_CUSTOM_HOTKEYS_DESC:
        "Enable custom hotkeys for the review cards commands. The default hotkeys wont be active after enabling this. Custom hotkeys can only be used when using the 'Open in new tab' option.",
    ENABLE_FILE_MENU_DELETE_BUTTON: "Enable file menu delete button",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Enables the delete button in the file menu for scheduling data",

    // Settings: data
    GROUP_DATA_STORAGE: "Зберігання даних планування",
    GROUP_DATA_STORAGE_DESC: "Оберіть, де зберігати дані планування",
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
        "Зберігати коментар планування в тому ж рядку, що й останній рядок картки?",
    INLINE_SCHEDULING_COMMENTS_DESC:
        "Увімкнення цього параметра не дасть HTML-коментарям ламати форматування списків.",
    STORE_IN_NOTES: "У нотатках",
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
    GROUP_TAGS_FOLDERS: "Теги та теки",
    FOLDERS_TO_IGNORE: "Теки для ігнорування",
    FOLDERS_TO_IGNORE_DESC:
        "Введіть шляхи тек або glob-шаблони в окремих рядках, напр. Templates/Scripts або **/*.excalidraw.md.",
    FLASHCARDS: "Картки",
    RESET_DEFAULT: "Скинути до типових",
    VALID_NUMBER_WARNING: "Будь ласка, введіть коректне число.",
};

export default uk;

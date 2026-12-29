// العربية

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const ar: IBaseLocale = {
    ...en,
    language: "ar",
    languageName: "العربية",

    // Common
    SAVE: "حفظ",
    CANCEL: "إلغاء",
    NO_INPUT: ".لم يتِم تقديم أي مُدخلات",
    CONFIRM: "Confirm",
    CLOSE: "أغلق",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "الرُزمَات",
    DUE_CARDS: "بطاقات مُستحقة",
    DUE: "Due",
    NEW_CARDS: "بطاقات جديدة",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "إجمالي البطاقات",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "صعب",
    GOOD: "جيد",
    EASY: "سهل",
    SHOW_ANSWER: "أظهِر الإجابة",
    AGAIN: "Again",

    // Card actions
    BACK: "رجوع",
    SKIP: "Skip",
    EDIT_CARD: "تعديل البطاقة",
    RESET_CARD_PROGRESS: "إعادة تعيين تقدُّمْ البطاقة",
    CURRENT_EASE_HELP_TEXT: ":السهولة الحالية",
    CURRENT_INTERVAL_HELP_TEXT: ":الفاصل الزمني الحالي",
    CARD_GENERATED_FROM: "${notePath} :تم إنشاؤها من",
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
    NEW: "جديد",

    // Intervals and dates
    DAYS_STR_IVL: "يوم/أيام ${interval}",
    MONTHS_STR_IVL: "شهر/أشهر ${interval}",
    YEARS_STR_IVL: "سنة/سنوات ${interval}",
    DAYS_STR_IVL_MOBILE: "ي${interval}",
    MONTHS_STR_IVL_MOBILE: "ش${interval}",
    YEARS_STR_IVL_MOBILE: "س${interval}",
    YESTERDAY: "البارحة",
    TODAY: "اليوم",
    TOMORROW: "الغد",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "افتح الملاحظة للمراجعة",
    REVIEW_DIFFICULTY_FILE_MENU: "${difficulty} :مراجعة",
    NO_DECK_EXISTS: "${deckName} لا يوجد رُزمَة",
    ALL_CAUGHT_UP: "😆 لقد تم القبض عليكم جميعا الآن",
    NOTES_REVIEW_QUEUE: "ملاحظات قائمة المراجعة",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Note",
    MONTH: "شهر",
    QUARTER: "ربع السنة",
    YEAR: "سنة",
    LIFETIME: "",
    FORECAST: "",
    FORECAST_DESC: "عدد البطاقات المستحقة في المستقبل",
    SCHEDULED: "المقرر",
    DAYS: "أيام",
    NUMBER_OF_CARDS: "عدد البطاقات",
    REVIEWS_PER_DAY: "المراجعات/اليوم ${avg} :متوسط",
    INTERVALS: "فواصل زمنية",
    INTERVALS_DESC: "التأخير حتى يتم عرض المراجعات مرة أخرى",
    COUNT: "عدد",
    INTERVALS_SUMMARY: "${longest} : أطول فاصل زمني ,${avg} :متوسط الفاصل الزمني",
    EASES: "السهولة",
    EASES_SUMMARY: "${avgEase} :متوسط السهولة",
    EASE: "Ease",
    CARD_TYPES: "أنواع البطاقات",
    CARD_TYPES_DESC: "وهذا يشمل البطاقات المخفية كذلك ، إن وجدت",
    CARD_TYPE_NEW: "جديدة",
    CARD_TYPE_YOUNG: "صغيرة",
    CARD_TYPE_MATURE: "ناضجة",
    CARD_TYPES_SUMMARY: " ${totalCardsCount} :إجمالي عدد البطاقات",
    SEARCH: "Search",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "${difficulty} مراجعة الملاحظة كـ",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "حدد رُزمَة للحشر",
    REVIEW_ALL_CARDS: "مراجعة البطاقات من جميع الملاحظات",
    REVIEW_NEW_CARDS: "مراجعة البطاقات الجديدة",
    REVIEW_CARDS_IN_NOTE: "مراجعة البطاقات  من هذه الملاحظة",
    CRAM_CARDS_IN_NOTE: "أحشر جميع بطاقات هذه الملاحظة",
    OPEN_REVIEW_QUEUE_VIEW: "Open Notes Review Queue in sidebar",

    // Notices
    SYNC_TIME_TAKEN: "${t}ms استغراق المزامنة",
    NOTE_IN_IGNORED_FOLDER: ".الملاحظة يتم حفظها ضمن المجلد الذي تم تجاهله (تحقق من الإعدادات)",
    PLEASE_TAG_NOTE: ".يرجى وضع وسم على الملاحظة بشكل مناسب للمراجعة (في الإعدادات)",
    RESPONSE_RECEIVED: ".استُلمت الاستجابة",

    // Status bar and views
    REVIEW_CARDS: "مراجعة البطاقات",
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
    CHECK_WIKI: '.<a href="${wikiUrl}">wiki</a> لمزيد من المعلومات ، تحقق من',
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
    NOTES: "ملاحظات",
    UI: "User Interface",
    LOGGING: "تسجيل",
    DISPLAY_SCHEDULING_DEBUG_INFO: "عرض معلومات التصحيح على وحدة تحكم المطور",
    DISPLAY_PARSER_DEBUG_INFO: "Show the parser's debugging information on the developer console",
    SCHEDULING: "Scheduling",
    HELP: "Help",
    STATS_TITLE: "إحصائيات",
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
    FLASHCARD_TAGS: "وُسوم البطاقات",
    FLASHCARD_TAGS_DESC: "#2أدخل الوُسوم مفصولة بمسافات أو أسطر جديدة ، أي بطاقات# رزمة3# رزمة",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "تحويل المجلدات إلى ملفات أصلية و ملفات الفرعية؟",
    CONVERT_FOLDERS_TO_DECKS_DESC: ".هذا هو بديل لخيار وسوم البطاقة أعلاه",
    BURY_SIBLINGS_TILL_NEXT_DAY: "أخفي البطاقات الشقيقة حتى اليوم التالي",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC:
        "cloze deletions : البطاقات الشقيقة هي بطاقات تم إنشاؤها من نفس نص البطاقة كـ",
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
    CONVERT_HIGHLIGHTS_TO_CLOZES: "Convert ==highlights== to clozes",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        'Add/remove the <code>${defaultPattern}</code> from your "Cloze Patterns"',
    CONVERT_BOLD_TEXT_TO_CLOZES: "Convert **bolded text** to clozes",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        'Add/remove the <code>${defaultPattern}</code> from your "Cloze Patterns"',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "Convert {{curly brackets}} to clozes",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        'Add/remove the <code>${defaultPattern}</code> from your "Cloze Patterns"',
    CLOZE_PATTERNS: "Cloze Patterns",
    CLOZE_PATTERNS_DESC:
        'Enter cloze patterns separated by newlines. Check the <a href="${docsUrl}">wiki</a> for guidance.',
    INLINE_CARDS_SEPARATOR: "فاصل من أجل البطاقات المضمنة",
    FIX_SEPARATORS_MANUALLY_WARNING:
        "ضع في حسابك أنه بعد تغيير هذا ، يجب عليك تعديل أي بطاقات لديك بالفعل يدويًا",
    INLINE_REVERSED_CARDS_SEPARATOR: "فاصل من أجل البطاقات العكسية المضمنة",
    MULTILINE_CARDS_SEPARATOR: "فاصل من أجل البطاقات المتعددة",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "فاصل من أجل البطاقات العكسية المتعددة",
    MULTILINE_CARDS_END_MARKER: "الأحرف التي تدل على نهاية الكلوزات وبطاقات التعلم المتعددة الأسطر",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "تمكين جزء مراجعة الملاحظات عند بدء التشغيل",
    TAGS_TO_REVIEW: "وسوم للمراجعة",
    TAGS_TO_REVIEW_DESC: "#أدخل الوسوم مفصولة بمسافات أو خطوط جديدة ، أي : مراجعة# وسم2# وسم3",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "افتح ملاحظة عشوائية للمراجعة",
    OPEN_RANDOM_NOTE_DESC: "(Pagerank) عند تعطيل هذا الخيار ،الملاحظات سيتم ترتيبُها حسب الأهمية",
    AUTO_NEXT_NOTE: "افتح الملاحظة التالية تلقائيًا بعد المراجعة",
    MAX_N_DAYS_REVIEW_QUEUE: "الحد الأقصى لعدد الأيام التي يجب عرضها على اللوحة اليمنى",
    MIN_ONE_DAY: "يجب أن يكون عدد الأيام 1 على الأقل",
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
    ALGORITHM: "خوارزمية",
    CHECK_ALGORITHM_WIKI: '<a href="${algoUrl}">algorithm details</a> :لمزيد من المعلومات تحقق من',
    SM2_OSR_VARIANT: "OSR's variant of SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "سهولة القاعدة",
    BASE_EASE_DESC: "الحد الأدنى = 130 ، ويفضل حوالي 250.",
    BASE_EASE_MIN_WARNING: "يجب أن تكون سهولة القاعدة 130 على الأقل.",
    LAPSE_INTERVAL_CHANGE: "الفاصل الزمني يتغير عند مراجعة بطاقة/ملاحظة صعبة",
    LAPSE_INTERVAL_CHANGE_DESC: "newInterval = oldInterval * intervalChange / 100.",
    EASY_BONUS: "مكافأة سهلة",
    EASY_BONUS_DESC:
        "تتيح لك المكافأة السهلة ضبط الفرق في الفواصل الزمنية بين الرد الجيد والسهل على بطاقة/ملاحظة (الحد الأدنى = 100 ٪).",
    EASY_BONUS_MIN_WARNING: "يجب أن تكون المكافأة السهلة 100 على الأقل.",
    LOAD_BALANCE: "Enable load balancer",
    LOAD_BALANCE_DESC: `Slightly tweaks the interval so that the number of reviews per day is more consistent.
        It's like Anki's fuzz but instead of being random, it picks the day with the least amount of reviews.
        It's turned off for small intervals.`,
    MAX_INTERVAL: "Maximum interval in days",
    MAX_INTERVAL_DESC: "يتيح لك وضع حد أعلى  للفاصل الزمني (افتراضي = 100 عام).",
    MAX_INTERVAL_MIN_WARNING: "يجب أن يكون الحد الأقصى للفاصل الزمني لمدة يوم واحد على الأقل.",
    MAX_LINK_CONTRIB: "أقصى مساهمة ارتباط",
    MAX_LINK_CONTRIB_DESC: "أقصى مساهمة للسهولة المرجحة للملاحظات المرتبطة بالسهولة الأولية.",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Flashcards & Notes",
    OBSIDIAN_INTEGRATION: "Integration into Obsidian",
    FLASHCARD_EASY_LABEL: "نص الزر سهل",
    FLASHCARD_GOOD_LABEL: "نص الزر جيد",
    FLASHCARD_HARD_LABEL: "نص الزر صعب",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: '"تخصيص التسمية للزر "سهل',
    FLASHCARD_GOOD_DESC: '"تخصيص التسمية للزر "جيد',
    FLASHCARD_HARD_DESC: '"تخصيص التسمية للزر "صعب',
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Button Press Delay (ms)",
    REVIEW_BUTTON_DELAY_DESC: "Add a delay to the review buttons before they can be pressed again.",
    SHOW_CARD_CONTEXT: "إظهار السياق في البطاقات؟",
    SHOW_CARD_CONTEXT_DESC: "i.e. Title > Heading 1 > Subheading > ... > Subheading",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Show next review time in the review buttons",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Useful to know how far in the future your cards are being pushed.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "نسبة ارتفاع البطاقة",
    CARD_MODAL_SIZE_PERCENT_DESC:
        "يجب ضبطها على 100 ٪ على الهاتف المحمول أو إذا كان لديك صور كبيرة جدًا",
    CARD_MODAL_WIDTH_PERCENT: "نسبة عرض البطاقة",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Convert cloze patterns to input fields",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Replace cloze patterns with input fields when reviewing cloze cards.",
    OPEN_IN_TAB: "Open in new tab",
    OPEN_IN_TAB_DESC: "Turn this off to open the plugin in a modal window",
    STATUS_BAR_SETTINGS: "Status Bar",
    SHOW_STATUS_BAR: "Show status bar",
    SHOW_STATUS_BAR_DESC: "Turn this off to hide all status messages in Obsidian's status bar",
    SHOW_CARD_STATUS_BAR_ITEM: "Show card status bar item",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_NOTE_STATUS_BAR_ITEM: "Show note status bar item",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the note's review status in Obsidian's status bar",
    ENABLE_FILE_MENU_REVIEW_OPTIONS:
        "فعّل خيارات المراجعة في قائمة الملف (مثال: مراجعة: سهل، جيد، صعب)",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "إذا قمت بتعطيل خيارات المراجعة في قائمة الملف، يمكنك مراجعة ملاحظاتك باستخدام أوامر الإضافة وإذا كنت قد حددتها، باستخدام مفاتيح الاختصار المرتبطة.",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE:
        "يجب أن يكون العرض الشجري للرُزم موسع بحيث تطهر الملفات الفرعية كلها",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        " عطل هذا الخيار لطي الرُزم المتداخلة في نفس البطاقة , مفيد إذا كان لديك بطاقات تنتمي إلى العديد من الرُزم في نفس الملف",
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
    INLINE_SCHEDULING_COMMENTS: "حفظ تعليق الجدولة على نفس السطر مثل السطر الأخير للبطاقة ؟",
    INLINE_SCHEDULING_COMMENTS_DESC: "لا تكسر تنسيق القائمة HTML سيؤدي تشغيل هذا إلى جعل تعليقات",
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
    FOLDERS_TO_IGNORE: "مجلدات لتجاهلها",
    FOLDERS_TO_IGNORE_DESC:
        "Enter folder paths or glob patterns on separate lines e.g. Templates/Scripts or **/*.excalidraw.md.",
    FLASHCARDS: "البطاقات",
    RESET_DEFAULT: "إعادة تعيين إلى الافتراضي",
    VALID_NUMBER_WARNING: "يرجى تقديم رقم صالح",
};

export default ar;

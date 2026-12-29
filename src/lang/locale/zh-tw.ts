// 繁體中文

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const zhTW: IBaseLocale = {
    ...en,
    language: "zh-tw",
    languageName: "繁體中文",

    // Common
    SAVE: "儲存",
    CANCEL: "取消",
    NO_INPUT: "沒有提供輸入。",
    CONFIRM: "Confirm",
    CLOSE: "臨近",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "牌組",
    DUE_CARDS: "到期卡片",
    DUE: "Due",
    NEW_CARDS: "新卡片",
    SEEN_CARDS: "Seen Cards",
    SEEN: "Seen",
    TOTAL_CARDS: "全部卡片",
    TOTAL: "Total",
    NO_DECKS_TO_REVIEW:
        "There are no decks with cards to review. Make sure you have created some flashcards by adding the tag 'flashcards' to a note and then add cards to it (see plugin page for details on that). In case you did all that and still don't see any decks here, then it will probably caused by a bug in the plugin. There is a known bug that happens when one reviews the cards very fast, then the system bugs out and the decks are not shown. Please try again to open the deck list after a few seconds.",

    // Card responses
    HARD: "較難",
    GOOD: "記得",
    EASY: "簡單",
    SHOW_ANSWER: "顯示答案",
    AGAIN: "Again",

    // Card actions
    BACK: "返回",
    SKIP: "略過",
    EDIT_CARD: "編輯卡片",
    RESET_CARD_PROGRESS: "重置卡片",
    CURRENT_EASE_HELP_TEXT: "目前掌握程度：",
    CURRENT_INTERVAL_HELP_TEXT: "目前間隔時間：",
    CARD_GENERATED_FROM: "生成自：${notePath}",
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
    NEW: "新",

    // Intervals and dates
    DAYS_STR_IVL: "${interval}天",
    MONTHS_STR_IVL: "${interval}月",
    YEARS_STR_IVL: "${interval}年",
    DAYS_STR_IVL_MOBILE: "${interval}天",
    MONTHS_STR_IVL_MOBILE: "${interval}月",
    YEARS_STR_IVL_MOBILE: "${interval}年",
    YESTERDAY: "昨天",
    TODAY: "今天",
    TOMORROW: "明天",

    // Note review
    OPEN_NOTE_FOR_REVIEW: "打開一個筆記開始復習",
    REVIEW_DIFFICULTY_FILE_MENU: "復習：${difficulty}",
    NO_DECK_EXISTS: "沒有 ${deckName} 牌組",
    ALL_CAUGHT_UP: "都復習完啦，你真棒！",
    NOTES_REVIEW_QUEUE: "筆記復習序列",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Note",
    MONTH: "月",
    QUARTER: "季",
    YEAR: "年",
    LIFETIME: "全部",
    FORECAST: "預測",
    FORECAST_DESC: "將要到期的卡片數量",
    SCHEDULED: "已排程",
    DAYS: "天",
    NUMBER_OF_CARDS: "卡片數量",
    REVIEWS_PER_DAY: "平均: 復習${avg} /天",
    INTERVALS: "間隔",
    INTERVALS_DESC: "到下一次復習的時間間隔",
    COUNT: "計數",
    INTERVALS_SUMMARY: "平均間隔時間: ${avg}, 最長間隔時間: ${longest}",
    EASES: "掌握程度",
    EASES_SUMMARY: "平均掌握程度: ${avgEase}",
    EASE: "Ease",
    CARD_TYPES: "卡片型別",
    CARD_TYPES_DESC: "如有，將顯示隱藏的卡片",
    CARD_TYPE_NEW: "新",
    CARD_TYPE_YOUNG: "較新",
    CARD_TYPE_MATURE: "熟悉",
    CARD_TYPES_SUMMARY: "總卡片數: ${totalCardsCount}",
    SEARCH: "Search",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "標記為「${difficulty}」",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "選擇要不計難易度復習的牌組",
    REVIEW_ALL_CARDS: "復習所有筆記中的卡片",
    REVIEW_NEW_CARDS: "復習新卡片",
    REVIEW_CARDS_IN_NOTE: "復習此筆記中的卡片",
    CRAM_CARDS_IN_NOTE: "不計難易度復習此筆記中的卡片",
    OPEN_REVIEW_QUEUE_VIEW: "Open Notes Review Queue in sidebar",

    // Notices
    SYNC_TIME_TAKEN: "同步時間 ${t}ms",
    NOTE_IN_IGNORED_FOLDER: "筆記儲存在已被忽略的路徑中（檢查設定選項）。",
    PLEASE_TAG_NOTE: "請將需要復習的筆記中加入正確的標籤（檢查設定選項）。",
    RESPONSE_RECEIVED: "回饋已收到",

    // Status bar and views
    REVIEW_CARDS: "復習卡片",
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
    CHECK_WIKI: '瞭解更多, 請點選<a href="${wikiUrl}">wiki</a>.',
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
    NOTES: "筆記",
    UI: "User Interface",
    LOGGING: "記錄中",
    DISPLAY_SCHEDULING_DEBUG_INFO: "在開發者控制台中顯示除錯資訊",
    DISPLAY_PARSER_DEBUG_INFO: "Show the parser's debugging information on the developer console",
    SCHEDULING: "Scheduling",
    HELP: "Help",
    STATS_TITLE: "統計",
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
    FLASHCARD_TAGS: "卡片標籤",
    FLASHCARD_TAGS_DESC: "輸入標籤（用空白或換行字元分隔），例如：#flashcards #deck2 #deck3.",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "是否將資料夾內容轉換為牌組和子牌組？",
    CONVERT_FOLDERS_TO_DECKS_DESC: "此選項為卡片標籤選項的替代選項。",
    BURY_SIBLINGS_TILL_NEXT_DAY: "將反轉卡片隱藏至下一天？",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC: "反轉卡片由同一卡片文字產生，例如：填空克漏字",
    REVIEW_CARD_ORDER_WITHIN_DECK: "復習時牌組內的卡片排序",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL: "牌組內順序 (全部新卡片優先)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL: "牌組內順序 (全部到期卡片優先)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "牌組內亂序 (全部新卡片優先)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM: "牌組內亂序 (全部到期卡片優先)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "牌組及卡片都亂序",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "復習時牌組的排序",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL: "順序 (在前一牌組內卡片都復習完後)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM: "亂序 (在前一牌組內卡片都復習完後)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "牌組及卡片都亂序",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "將 ==高亮== 轉換為填空克漏字？",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        '在 "填空克漏字模式" 中加入/移除 <code>${defaultPattern}</code>',
    CONVERT_BOLD_TEXT_TO_CLOZES: "將 **粗體** 轉換為填空克漏字？",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        '在 "填空克漏字模式" 中加入/移除 <code>${defaultPattern}</code>',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "將 {{大括號}} 轉換為填空克漏字？",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        '在 "填空克漏字模式" 中加入/移除 <code>${defaultPattern}</code>',
    CLOZE_PATTERNS: "填空克漏字模式",
    CLOZE_PATTERNS_DESC:
        '輸入以換行符分隔的填空克漏字模式. Check the <a href="${docsUrl}">wiki</a> for guidance.',
    INLINE_CARDS_SEPARATOR: "單行卡片的分隔字元",
    FIX_SEPARATORS_MANUALLY_WARNING: "注意：更改此選項後你將需要自行更改已存在卡片的分隔字元。",
    INLINE_REVERSED_CARDS_SEPARATOR: "單行反轉卡片的分隔字元",
    MULTILINE_CARDS_SEPARATOR: "多行卡片的分隔字元",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "多行翻轉卡片的分隔字元",
    MULTILINE_CARDS_END_MARKER: "表示填空和多行闪卡结束的字符",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "啟動時開啟筆記復習窗格",
    TAGS_TO_REVIEW: "復習標籤",
    TAGS_TO_REVIEW_DESC: "輸入標籤，用空格或換行字元分隔，例如：#review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "復習隨機筆記",
    OPEN_RANDOM_NOTE_DESC: "關閉此選項，筆記將以重要度(PageRank)排序。",
    AUTO_NEXT_NOTE: "復習後自動打開下一個筆記",
    MAX_N_DAYS_REVIEW_QUEUE: "右邊面板顯示的最大天數",
    MIN_ONE_DAY: "天數最小值為1",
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
    ALGORITHM: "演算法",
    CHECK_ALGORITHM_WIKI: '瞭解更多, 請點選<a href="${algoUrl}">算法實現</a>.',
    SM2_OSR_VARIANT: "OSR's variant of SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "基礎掌握程度",
    BASE_EASE_DESC: "最小值130，推薦值約250.",
    BASE_EASE_MIN_WARNING: "基礎掌握程度的最小值為130。",
    LAPSE_INTERVAL_CHANGE: "將復習時標註為「較難」的卡片或筆記復習間隔縮短",
    LAPSE_INTERVAL_CHANGE_DESC: "新復習間隔 = 原復習間隔 * 間隔改變係數 / 100.",
    EASY_BONUS: "簡單獎勵",
    EASY_BONUS_DESC: "簡單獎勵設定「記得」和「簡單」卡片或筆記的復習間隔差距（最小值100%）。",
    EASY_BONUS_MIN_WARNING: "簡單獎勵至少為100。",
    LOAD_BALANCE: "Enable load balancer",
    LOAD_BALANCE_DESC: `Slightly tweaks the interval so that the number of reviews per day is more consistent.
        It's like Anki's fuzz but instead of being random, it picks the day with the least amount of reviews.
        It's turned off for small intervals.`,
    MAX_INTERVAL: "最大間隔（天）",
    MAX_INTERVAL_DESC: "設定復習的最大間隔時間（預設值100年）。",
    MAX_INTERVAL_MIN_WARNING: "最大間隔至少為1天",
    MAX_LINK_CONTRIB: "最大鏈接貢獻",
    MAX_LINK_CONTRIB_DESC: "鏈接筆記的加權掌握程度對原始掌握程度的最大貢獻。",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "Flashcards & Notes",
    OBSIDIAN_INTEGRATION: "Integration into Obsidian",
    FLASHCARD_EASY_LABEL: "簡單按鈕文字",
    FLASHCARD_GOOD_LABEL: "記得按鈕文字",
    FLASHCARD_HARD_LABEL: "較難按鈕文字",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: "自訂「簡單」按鈕的標籤",
    FLASHCARD_GOOD_DESC: "自訂「記得」按鈕的標籤",
    FLASHCARD_HARD_DESC: "自訂「較難」按鈕的標籤",
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "Button Press Delay (ms)",
    REVIEW_BUTTON_DELAY_DESC: "Add a delay to the review buttons before they can be pressed again.",
    SHOW_CARD_CONTEXT: "在卡片中顯示上下文？",
    SHOW_CARD_CONTEXT_DESC: "例如：標題 > 副標題 > 小標題 > ... > 小標題",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "Show next review time in the review buttons",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC:
        "Useful to know how far in the future your cards are being pushed.",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "卡片高度百分比",
    CARD_MODAL_SIZE_PERCENT_DESC: "在移動端或需要較大圖片時應設定為100%",
    CARD_MODAL_WIDTH_PERCENT: "卡片寬度百分比",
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
    ENABLE_FILE_MENU_REVIEW_OPTIONS: "請在檔案選單中啟用檢視選項（例如：檢視：簡單、記得、較難）",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "如果您在檔案選單中停用檢視選項，您可以使用插件指令檢視筆記，如果有設定，也可以使用相關的快捷鍵。",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE: "牌組樹最初應顯示為展開",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "關閉此選項可摺疊同一張卡片中的巢狀牌組。如果您的卡片屬於同一檔案中的許多套牌，則很有用。",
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
    INLINE_SCHEDULING_COMMENTS: "是否將計劃重複時間儲存在卡片最後一行的同一行？",
    INLINE_SCHEDULING_COMMENTS_DESC: "勾選後HTML註解不會破壞列表格式問題。",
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
    FOLDERS_TO_IGNORE: "忽略此資料夾",
    FOLDERS_TO_IGNORE_DESC:
        "Enter folder paths or glob patterns on separate lines e.g. Templates/Scripts or **/*.excalidraw.md.",
    FLASHCARDS: "卡片",
    RESET_DEFAULT: "重置為預設值",
    VALID_NUMBER_WARNING: "請輸入有效的數字。",
};

export default zhTW;

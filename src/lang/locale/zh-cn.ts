// 简体中文

import { IBaseLocale } from "src/lang/base-locale";
import en from "src/lang/locale/en";

const zhCN: IBaseLocale = {
    ...en,
    language: "zh-cn",
    languageName: "简体中文",

    // Common
    SAVE: "保存",
    CANCEL: "取消",
    NO_INPUT: "没有提供输入。",
    CONFIRM: "Confirm",
    CLOSE: "临近",
    OPEN_MENU: "Open menu",
    COPY: "Copy",

    // Deck list
    CRAM_MODE: "Cram Mode",
    REVIEW_MODE: "Review Mode",
    DECKS: "卡组",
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
    HARD: "较难",
    GOOD: "记得",
    EASY: "简单",
    SHOW_ANSWER: "显示答案",
    AGAIN: "Again",

    // Card actions
    BACK: "返回",
    SKIP: "略过",
    EDIT_CARD: "编辑卡片",
    RESET_CARD_PROGRESS: "重置卡片",
    CURRENT_EASE_HELP_TEXT: "目前掌握程度：",
    CURRENT_INTERVAL_HELP_TEXT: "目前间隔：",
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
    OPEN_NOTE_FOR_REVIEW: "打开一个笔记开始复习",
    REVIEW_DIFFICULTY_FILE_MENU: "复习：${difficulty}",
    NO_DECK_EXISTS: "没有 ${deckName} 卡组",
    ALL_CAUGHT_UP: "都复习完啦，你真棒！",
    NOTES_REVIEW_QUEUE: "笔记复习序列",
    NOTE_REVIEW_QUEUE_HINT: "Click on the 3 dots next to the note to open the review menu.",
    NOTE_REVIEW_QUEUE_EMPTY_HINT:
        "There are no notes to review. To add some notes, add the tag 'review' in one of your notes.",

    // Statistics
    NOTE: "Note",
    MONTH: "月",
    QUARTER: "季",
    YEAR: "年",
    LIFETIME: "全部",
    FORECAST: "预期",
    FORECAST_DESC: "将要到期的卡片数量",
    SCHEDULED: "已排期",
    DAYS: "天",
    NUMBER_OF_CARDS: "卡片数量",
    REVIEWS_PER_DAY: "平均: 复习${avg} /天",
    INTERVALS: "间隔",
    INTERVALS_DESC: "到下一次复习的时间间隔",
    COUNT: "计数",
    INTERVALS_SUMMARY: "平均间隔时间: ${avg}, 最长间隔时间: ${longest}",
    EASES: "掌握程度",
    EASES_SUMMARY: "平均掌握程度: ${avgEase}",
    EASE: "Ease",
    CARD_TYPES: "卡片类型",
    CARD_TYPES_DESC: "如有，将显示隐藏的卡片",
    CARD_TYPE_NEW: "新",
    CARD_TYPE_YOUNG: "较新",
    CARD_TYPE_MATURE: "熟悉",
    CARD_TYPES_SUMMARY: "总卡片数: ${totalCardsCount}",
    SEARCH: "Search",
    PERIOD_TITLE: "Period",
    PERIOD_DESC: "Period of time to display in the charts",

    // Commands
    UNSUSPEND_CARDS_IN_NOTE: "Unsuspend flashcards in this note",
    CARDS_UNSUSPENDED: "Unsuspended ${count} card(s).",
    REVIEW_NOTE_DIFFICULTY_CMD: "标记为“${difficulty}”",
    REVIEW_CARD_DIFFICULTY_CMD: "Review card as ${difficulty}",
    CRAM_ALL_CARDS: "选择要集中复习的卡组",
    REVIEW_ALL_CARDS: "复习所有笔记中的卡片",
    REVIEW_NEW_CARDS: "复习新卡片",
    REVIEW_CARDS_IN_NOTE: "复习此笔记中的卡片",
    CRAM_CARDS_IN_NOTE: "集中复习此笔记中的卡片",
    OPEN_REVIEW_QUEUE_VIEW: "在侧边栏中打开笔记复习队列",

    // Notices
    SYNC_TIME_TAKEN: "同步时间 ${t}ms",
    NOTE_IN_IGNORED_FOLDER: "笔记保存在已被忽略的路径中（检查设置选项）。",
    PLEASE_TAG_NOTE: "请将需要复习的笔记中加入正确的标签（检查设置选项）。",
    RESPONSE_RECEIVED: "反馈已收到",

    // Status bar and views
    REVIEW_CARDS: "复习卡片",
    REVIEW_REMINDER_NOTICE: "闪卡已经可以复习了。回到 Obsidian 继续学习。",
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
    CHECK_WIKI: '了解更多, 请点击<a href="${wikiUrl}">wiki</a>.',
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
    NOTES: "笔记",
    UI: "User Interface",
    LOGGING: "记录中",
    DISPLAY_SCHEDULING_DEBUG_INFO: "在开发者控制台中显示调试信息",
    DISPLAY_PARSER_DEBUG_INFO: "Show the parser's debugging information on the developer console",
    SCHEDULING: "Scheduling",
    HELP: "Help",
    STATS_TITLE: "数据",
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
    GROUP_FLASHCARD_REVIEW: "闪卡复习",
    GROUP_FLASHCARD_SEPARATORS: "闪存卡分隔符",
    FLASHCARD_TAGS: "卡片标签",
    FLASHCARD_TAGS_DESC: "输入标签，用空格或新建行分隔，例如：#flashcards #deck2 #deck3.",
    FLASHCARD_TAGS_TO_IGNORE: "Tags to ignore",
    FLASHCARD_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from flashcard review.",
    CONVERT_FOLDERS_TO_DECKS: "将文件夹内容转换为卡片组和子卡片组",
    CONVERT_FOLDERS_TO_DECKS_DESC: "此选项为卡片标签选项的替代选项。",
    BURY_SIBLINGS_TILL_NEXT_DAY: "将关联卡片隐藏至下一天",
    BURY_SIBLINGS_TILL_NEXT_DAY_DESC: "关联卡片是来自同一卡片的不同形式， 例如：完形填空卡片",
    REVIEW_CARD_ORDER_WITHIN_DECK: "复习时卡片组内的卡片排序",
    REVIEW_CARD_ORDER_NEW_FIRST_SEQUENTIAL: "卡片组内顺序 (全部新卡片优先)",
    REVIEW_CARD_ORDER_DUE_FIRST_SEQUENTIAL: "卡片组内顺序 (全部到期卡片优先)",
    REVIEW_CARD_ORDER_NEW_FIRST_RANDOM: "卡片组内乱序 (全部新卡片优先)",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM: "卡片组内乱序 (全部到期卡片优先)",
    REVIEW_CARD_ORDER_RANDOM_DECK_AND_CARD: "卡片组及卡片都乱序",
    REVIEW_CARD_ORDER_DUE_FIRST_RANDOM_DECK_AND_CARD:
        "Random card from random deck (All due cards first)",
    REVIEW_DECK_ORDER: "复习时卡片组的排序",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_SEQUENTIAL: "顺序 (在前一卡片组内卡片都复习完后)",
    REVIEW_DECK_ORDER_PREV_DECK_COMPLETE_RANDOM: "乱序 (在前一卡片组内卡片都复习完后)",
    REVIEW_DECK_ORDER_RANDOM_DECK_AND_CARD: "卡片组及卡片都乱序",
    CONVERT_HIGHLIGHTS_TO_CLOZES: "将 ==高亮== 转换为完形填空",
    CONVERT_HIGHLIGHTS_TO_CLOZES_DESC:
        '添加/删除 "完形填空模式" 中的 <code>${defaultPattern}</code>',
    CONVERT_BOLD_TEXT_TO_CLOZES: "将 **粗体** 转换为完形填空",
    CONVERT_BOLD_TEXT_TO_CLOZES_DESC:
        '添加/删除 "完形填空模式" 中的 <code>${defaultPattern}</code>',
    CONVERT_CURLY_BRACKETS_TO_CLOZES: "将 {{大括号}} 转换为完形填空",
    CONVERT_CURLY_BRACKETS_TO_CLOZES_DESC:
        '添加/删除 "完形填空模式" 中的 <code>${defaultPattern}</code>',
    CLOZE_PATTERNS: "完形填空模式",
    CLOZE_PATTERNS_DESC:
        '输入以换行符分隔的完形填空模式. Check the <a href="${docsUrl}">wiki</a> for guidance.',
    INLINE_CARDS_SEPARATOR: "单行卡片的分隔符",
    FIX_SEPARATORS_MANUALLY_WARNING: "注意：更改此选项后你将需要自行更改已存在卡片的分隔符。",
    INLINE_REVERSED_CARDS_SEPARATOR: "单行翻转卡片的分隔符",
    MULTILINE_CARDS_SEPARATOR: "多行卡片的分隔符",
    MULTILINE_REVERSED_CARDS_SEPARATOR: "多行翻转卡片的分隔符",
    MULTILINE_CARDS_END_MARKER: "表示填空和多行闪卡结束的字符",

    // Settings: notes
    REVIEW_PANE_ON_STARTUP: "启动时开启笔记复习窗格",
    TAGS_TO_REVIEW: "复习标签",
    TAGS_TO_REVIEW_DESC: "输入标签，用空格或新建行分隔，例如：#review #tag2 #tag3.",
    NOTE_TAGS_TO_IGNORE: "Tags to ignore",
    NOTE_TAGS_TO_IGNORE_DESC:
        "Enter tags separated by spaces or newlines. Notes containing any of these tags will be excluded from note review.",
    OPEN_RANDOM_NOTE: "复习随机笔记",
    OPEN_RANDOM_NOTE_DESC: "关闭此选项，笔记将以重要度(PageRank)排序。",
    AUTO_NEXT_NOTE: "复习后自动打开下一个笔记",
    MAX_N_DAYS_REVIEW_QUEUE: "右边栏中显示的最大天数",
    MIN_ONE_DAY: "天数最小值为1",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE: "Date format for note review queue",
    DATE_FORMAT_FOR_NOTE_REVIEW_QUEUE_DESC:
        'Date format for note review queue (see <a href="${docsUrl}">moment.js</a> for details). It only updates, once the note review queue is reopened.',

    // Settings: scheduling
    REVIEW_REMINDERS: "复习提醒",
    REVIEW_REMINDERS_DESC: "定期检查是否有新的或到期的闪卡，并在可以复习时提醒你。",
    REVIEW_REMINDER_CHECK_ON_STARTUP: "启动后立即检查",
    REVIEW_REMINDER_CHECK_ON_STARTUP_DESC:
        "在 Obsidian 布局就绪后立即执行一次检查，不等待首次周期触发。",
    REVIEW_REMINDER_INTERVAL: "提醒间隔（分钟）",
    REVIEW_REMINDER_INTERVAL_DESC: "每 N 分钟检查一次。最小 1 分钟，最大 1440 分钟。",
    REVIEW_REMINDER_INTERVAL_MIN_WARNING: "提醒间隔必须是 1 到 1440 之间的数字。",
    REVIEW_REMINDER_MESSAGE: "提醒消息",
    REVIEW_REMINDER_MESSAGE_DESC: "可选的自定义提醒文案。留空时使用默认消息。",
    REVIEW_REMINDER_AUTO_OPEN: "自动打开复习",
    REVIEW_REMINDER_AUTO_OPEN_DESC: "启用后，提醒触发时会直接打开现有的闪卡复习界面。",
    REVIEW_REMINDER_SHOW_NOTICE: "提醒时显示通知",
    REVIEW_REMINDER_SHOW_NOTICE_DESC: "提醒触发时显示一个临时通知。",
    REVIEW_REMINDER_PLAY_SOUND: "提醒时播放声音",
    REVIEW_REMINDER_PLAY_SOUND_DESC: "提醒触发时播放一段简短提示音。",
    REVIEW_REMINDER_BOUNCE_DOCK: "提醒时弹跳 Dock 图标",
    REVIEW_REMINDER_BOUNCE_DOCK_DESC: "在桌面端，提醒触发时弹跳 Dock 图标。",
    ALGORITHM: "算法",
    CHECK_ALGORITHM_WIKI: '了解更多, 请点击<a href="${algoUrl}">算法实现</a>.',
    SM2_OSR_VARIANT: "OSR's variant of SM-2",
    SWITCH_TO_FSRS_ALGORITHM: "Switch flashcard algorithm to FSRS?",
    CONFIRM_FSRS_ALGORITHM_SWITCH:
        "Switching to FSRS may cause unforseen data loss, as it is still not tested enough! Switching changes how flashcard scheduling data is formatted as cards are reviewed. this means that rewritten cards in the FSRS format, will require a lot more parameters and thus a longer, more intrusive, scheduling data comment. There is best effort backwards compatibility for the scheduling comments, in case you might want to switch back to OSR. This means your scheduling data will be rewritten to the OSR format once you review a card with OSR enabled.",
    BASE_EASE: "基础掌握程度",
    BASE_EASE_DESC: "最小值130，推荐值约250.",
    BASE_EASE_MIN_WARNING: "基础掌握程度的最小值为130。",
    LAPSE_INTERVAL_CHANGE: "将复习时标注为“较难”的卡片或笔记复习间隔缩短",
    LAPSE_INTERVAL_CHANGE_DESC: "新复习间隔 = 原复习间隔 * 间隔改变系数 / 100.",
    EASY_BONUS: "简单奖励",
    EASY_BONUS_DESC: "简单奖励设定“记得”和“简单”卡片或笔记的复习间隔差距（最小值100%）。",
    EASY_BONUS_MIN_WARNING: "简单奖励至少为100。",
    LOAD_BALANCE: "Enable load balancer",
    LOAD_BALANCE_DESC: `Slightly tweaks the interval so that the number of reviews per day is more consistent.
        It's like Anki's fuzz but instead of being random, it picks the day with the least amount of reviews.
        It's turned off for small intervals.`,
    MAX_INTERVAL: "最大间隔（天）",
    MAX_INTERVAL_DESC: "设定复习的最大间隔时间（默认值100年）。",
    MAX_INTERVAL_MIN_WARNING: "最大间隔至少为1天",
    MAX_LINK_CONTRIB: "最大链接收益",
    MAX_LINK_CONTRIB_DESC: "链接笔记的加权掌握程度对原始掌握程度的最大贡献。",
    START_OF_DAY: "Start of day",
    START_OF_DAY_DESC: "The time at which the day begins (Format: HH:MM:SS, Default: 00:00:00)",
    INVALID_START_OF_DAY_WARNING: "Invalid format for start of day",

    // Settings: interface
    GROUP_FLASHCARDS_NOTES: "闪卡和笔记",
    OBSIDIAN_INTEGRATION: "Integration into Obsidian",
    FLASHCARD_EASY_LABEL: "“简单”按钮文本",
    FLASHCARD_GOOD_LABEL: "“记得”按钮文本",
    FLASHCARD_HARD_LABEL: "“较难”按钮文本",
    FLASHCARD_AGAIN_LABEL: "Again Button Text",
    FLASHCARD_EASY_DESC: "自定义“简单”按钮的标签",
    FLASHCARD_GOOD_DESC: "自定义“记得”按钮的标签",
    FLASHCARD_HARD_DESC: "自定义“较难”按钮的标签",
    FLASHCARD_AGAIN_DESC: 'Customize the label for the "Again" Button',
    REVIEW_BUTTON_DELAY: "按钮按下延迟（毫秒）",
    REVIEW_BUTTON_DELAY_DESC: "在再次按下复习按钮前增加延迟。",
    SHOW_CARD_CONTEXT: "在卡片中显示上下文",
    SHOW_CARD_CONTEXT_DESC: "例如：标题 > 副标题 > 小标题 > ... > 小标题",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS: "将下次复习时间显示在复习按钮",
    SHOW_INTERVAL_IN_REVIEW_BUTTONS_DESC: "了解你的卡片被推迟了多久对你很有用",
    SHOW_DELETE_BUTTON: "Show Delete button",
    SHOW_DELETE_BUTTON_DESC: "Adds a delete button to the card review UI.",
    CARD_MODAL_HEIGHT_PERCENT: "卡片高度百分比",
    CARD_MODAL_SIZE_PERCENT_DESC: "请在移动端使用并需要浏览较大图片时设为100%",
    CARD_MODAL_WIDTH_PERCENT: "卡片宽度百分比",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS: "Convert cloze patterns to input fields",
    CONVERT_CLOZE_PATTERNS_TO_INPUTS_DESC:
        "Replace cloze patterns with input fields when reviewing cloze cards.",
    OPEN_IN_TAB: "在新标签打开",
    OPEN_IN_TAB_DESC: "关闭此选项可在模式窗口中打开插件",
    STATUS_BAR_SETTINGS: "Status Bar",
    SHOW_STATUS_BAR: "显示在状态栏",
    SHOW_STATUS_BAR_DESC: "将此关闭以隐藏 Obsidian 状态栏中的卡片复习状态。",
    SHOW_CARD_STATUS_BAR_ITEM: "Show card status bar item",
    SHOW_CARD_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the flashcard's review status in Obsidian's status bar",
    SHOW_NOTE_STATUS_BAR_ITEM: "Show note status bar item",
    SHOW_NOTE_STATUS_BAR_ITEM_DESC:
        "Turn this off to hide the note's review status in Obsidian's status bar",
    ENABLE_FILE_MENU_REVIEW_OPTIONS: "请在文件菜单中启用复习选项（例如：复习：简单、良好、困难",
    ENABLE_FILE_MENU_REVIEW_OPTIONS_DESC:
        "如果您在文件菜单中禁用复习选项，您可以使用插件命令来复习笔记，如果您定义了相关快捷键，也可以使用它们。",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE: "默认在列表中展开嵌套子牌组",
    INITIALLY_EXPAND_SUBDECKS_IN_TREE_DESC:
        "关闭此选项可折叠同一张卡片中的嵌套牌组。如果您的卡片属于同一文件中的许多套牌，则很有用。",
    USE_CUSTOM_HOTKEYS: "Use custom hotkeys",
    USE_CUSTOM_HOTKEYS_DESC:
        "Enable custom hotkeys for the review cards commands. The default hotkeys wont be active after enabling this. Custom hotkeys can only be used when using the 'Open in new tab' option.",
    ENABLE_FILE_MENU_DELETE_BUTTON: "Enable file menu delete button",
    ENABLE_FILE_MENU_DELETE_BUTTON_DESC:
        "Enables the delete button in the file menu for scheduling data",

    // Settings: data
    GROUP_DATA_STORAGE: "存储计划数据",
    GROUP_DATA_STORAGE_DESC: "选择存储计划数据位置",
    PLUGIN_DATA_STORE_INFO:
        "复习计划数据保存在库内的 Markdown 文件中，位置由“计划数据”中的文件夹设置决定。每篇笔记的属性中都会添加唯一标识 sr-id，因此无论在 Obsidian 内还是在外部重命名或移动笔记，都能保留其复习计划。卡片的复习计划按卡片文本的哈希值识别；修改卡片正面会重置其复习计划。",
    MIGRATE_TO_PLUGIN_DATA: "将复习计划迁移到插件数据中？",
    CONFIRM_MIGRATE_TO_PLUGIN_DATA:
        "所有 <!--SR:...--> 注释和 sr-* 笔记属性都将移至库内的 Markdown 计划文件，每篇笔记的属性中还会添加 sr-id 作为固定标识。大型库可能需要一些时间。请等迁移完成后再编辑笔记。",
    MIGRATING_TO_PLUGIN_DATA: "正在将复习计划迁移到插件数据中…",
    MIGRATE_TO_NOTES: "将复习计划迁回笔记？",
    CONFIRM_MIGRATE_TO_NOTES:
        "所有复习计划数据都将以 <!--SR:...--> 注释和 sr-* 笔记属性的形式写回笔记。大型库可能需要一些时间。请等迁移完成后再编辑笔记。",
    MIGRATING_TO_NOTES: "正在将复习计划迁回笔记…",
    INLINE_SCHEDULING_COMMENTS: "将计划重复日期保存在卡片最后一行的同一行",
    INLINE_SCHEDULING_COMMENTS_DESC: "HTML注释不再破坏列表格式",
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
    GROUP_TAGS_FOLDERS: "标签和文件夹",
    FOLDERS_TO_IGNORE: "忽略此文件夹",
    FOLDERS_TO_IGNORE_DESC:
        "在单独一行中输入文件夹路径或全局模式，例如 Templates/Scripts 或 .excalidraw.md。",
    FLASHCARDS: "卡片",
    RESET_DEFAULT: "重置为默认",
    VALID_NUMBER_WARNING: "请输入有效的数字。",
};

export default zhCN;

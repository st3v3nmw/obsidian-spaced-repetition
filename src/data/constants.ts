export const SR_COMMENT_AND_WHITESPACE_FINDER = /\s?<!--SR:!.+?-->/g;
export const ALL_SR_COMMENT_FINDER = /<!--SR:!.+?-->/g;
export const ONE_SR_COMMENT_FINDER = /<!--SR:!.+?-->/;
export const FSRS_SCHEDULE_EXTRACTOR =
    /<!--SR:!fsrs,(.+?),(\d+),(\d+),(\d+),(\d+),(\d+),(\d+),(.+?)-->/gm;
export const SM2_SCHEDULE_INFO_EXTRACTOR = /<!--SR:!(.+?),(\d+),(\d+),*(\d+)*-->/gm;

export const YAML_FRONT_MATTER_REGEX = /^---\r?\n((?:.*\r?\n)*?)---/;

export const MULTI_SCHEDULING_EXTRACTOR = /!([\d-]+),(\d+),(\d+)/gm;

export const OBSIDIAN_TAG_AT_STARTOFLINE_REGEX = /^#[^\s#]+/gi;
// Character class source for one character of a tag name, "/" included
export const OBSIDIAN_TAG_CHAR =
    "[^\\s\\u2000-\\u206F\\u2E00-\\u2E7F'!\"#$%&()*+,.:;<=>?@^`{|}~\\[\\]\\\\]";

// https://help.obsidian.md/Linking+notes+and+files/Internal+links#Link+to+a+block+in+a+note
// Block identifiers can only consist of letters, numbers, and dashes.
// RZ: 2024-01-01 Empirically determined that obsidian only recognizes a block identifier if the
// "^" is preceded by a space
export const OBSIDIAN_BLOCK_ID_ENDOFLINE_REGEX = / (\^[a-zA-Z0-9-]+)$/;
export const SR_DATA_ID_TAG = "^sr-data-id-";
export const SR_METADATA_CALLOUT = "> [!sr|card-metadata]";

export const PREFERRED_DATE_FORMAT = "YYYY-MM-DD";
export const ALLOWED_DATE_FORMATS = [PREFERRED_DATE_FORMAT, "DD-MM-YYYY", "ddd MMM DD YYYY"];

export const COLLAPSE_ICON =
    '<svg viewBox="0 0 100 100" width="8" height="8" class="svg-icon right-triangle"><path fill="currentColor" stroke="currentColor" d="M94.9,20.8c-1.4-2.5-4.1-4.1-7.1-4.1H12.2c-3,0-5.7,1.6-7.1,4.1c-1.3,2.4-1.2,5.2,0.2,7.6L43.1,88c1.5,2.3,4,3.7,6.9,3.7 s5.4-1.4,6.9-3.7l37.8-59.6C96.1,26,96.2,23.2,94.9,20.8L94.9,20.8z"></path></svg>';

export const TICKS_PER_DAY = 24 * 3600 * 1000;

export const SR_HTML_COMMENT_BEGIN = "<!--SR:";
export const SR_HTML_COMMENT_END = "-->";

// Appended to a card's schedule segment within the SR comment to mark the card as suspended, e.g.
// <!--SR:!2023-09-02,4,270,suspended!2023-09-02,5,270-->
// Suspended cards are never shown for review (neither review nor cram mode) until unsuspended.
export const SR_SUSPENDED_FLAG = "suspended";

// Appended to a card's schedule segment within the SR comment to store the card's permanent id, e.g.
// <!--SR:!2023-09-02,4,270,id=k2n8x0c4qz7m!2023-09-02,5,270,suspended,id=0d3fj6w1p9ha-->
// The id identifies the card in the usage history, independent of its text or position.
export const SR_CARD_ID_PREFIX = "id=";

export const SR_TAB_VIEW = "spaced-repetition-tab-view";

// Disables the error hiding workaround (see src/ui/sr-tab-view.tsx)
// Enables emulated platform detection via the EmulatedPlatform() function
export const DEBUG_MODE_ENABLED = false;

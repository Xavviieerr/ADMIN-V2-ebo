export const DICTIONARY_LIST_LIMIT = 10;

/** Sort choices for the dictionary list. A blank value sends no sort params. */
export const DICTIONARY_SORT_OPTIONS = [
	{ value: "", labelKey: "common.sortDefault", label: "Default order" },
	{ value: "ota", labelKey: "common.sortWordsAZ", label: "Words (A–Z)" },
	{ value: "createdAt", labelKey: "common.sortNewestFirst", label: "Newest first" },
	{ value: "updatedAt", labelKey: "common.sortRecentlyUpdated", label: "Recently updated" },
];

/** Direction paired with each non-blank sort field. */
export const DICTIONARY_SORT_DIR: Record<string, string> = {
	ota: "ASC",
	createdAt: "DESC",
	updatedAt: "DESC",
};

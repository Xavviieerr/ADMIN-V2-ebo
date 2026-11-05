// Contract literals, filter vocabulary and canonical routes for the
// Customs & Traditions feature.
//
// Every value here was verified against the development API:
// - 8 category literals (POST /customs 400s on anything else).
// - `subCategory` is a fixed, case-sensitive 39-value list grouped by
//   category. The backend validates the value but does NOT cross-validate it
//   against the category, so the UI groups them for usability only.
// - statuses are pending | approved | rejected.
// - sortBy supports createdAt, updatedAt and title.

export const CUSTOM_CATEGORIES = [
  "ceremonies_and_rites",
  "festivals_and_celebrations",
  "food_and_cuisine",
  "clothing_and_attire",
  "language_and_proverbs",
  "arts_and_crafts",
  "beliefs_and_spirituality",
  "social_norms_and_etiquette",
] as const;

export type CustomCategory = (typeof CUSTOM_CATEGORIES)[number];

/** Verified subcategory literals, grouped by their nominal category. */
export const CUSTOM_SUBCATEGORIES: Record<CustomCategory, readonly string[]> = {
  ceremonies_and_rites: [
    "Birth Rites",
    "Coming of Age",
    "Marriage Rites",
    "Burial Rites",
    "Coronation",
    "Purification Rites",
  ],
  festivals_and_celebrations: [
    "New Yam Festival",
    "Harvest Festival",
    "Water Festival",
    "Community Day",
  ],
  food_and_cuisine: [
    "Traditional Dishes",
    "Ceremonial Foods",
    "Drinks & Beverages",
    "Food Preparation Methods",
  ],
  clothing_and_attire: [
    "Traditional Wear",
    "Ceremonial Attire",
    "Accessories & Jewelry",
    "Weaving & Fabric",
  ],
  language_and_proverbs: [
    "Proverbs",
    "Idioms",
    "Oral Poetry",
    "Storytelling",
    "Greetings & Salutations",
  ],
  arts_and_crafts: [
    "Sculpture",
    "Pottery",
    "Weaving",
    "Music & Instruments",
    "Dance Forms",
    "Painting",
  ],
  beliefs_and_spirituality: [
    "Traditional Religion",
    "Ancestral Worship",
    "Divination",
    "Healing Practices",
    "Taboos",
  ],
  social_norms_and_etiquette: [
    "Greetings",
    "Respect Protocols",
    "Gender Roles",
    "Age Grade Systems",
    "Conflict Resolution",
  ],
};

/** Flat, de-duplicated list used to validate query-string values. */
export const CUSTOM_ALL_SUBCATEGORIES: string[] = Array.from(
  new Set(Object.values(CUSTOM_SUBCATEGORIES).flat()),
);

export const CUSTOM_STATUSES = ["pending", "approved", "rejected"] as const;

export type CustomStatus = (typeof CUSTOM_STATUSES)[number];

export const CUSTOM_SORT_BY = ["createdAt", "updatedAt", "title"] as const;

export type CustomSortBy = (typeof CUSTOM_SORT_BY)[number];

export const CUSTOM_SORT_DIRS = ["ASC", "DESC", "asc", "desc"] as const;

export type CustomSortDir = (typeof CUSTOM_SORT_DIRS)[number];

/** Backend default is 10 and caps at 100. */
export const CUSTOMS_LIST_LIMIT = 10;

// Backend minimums verified against POST /customs and the section/entry
// endpoints. Validation constants live here so forms and pure validators
// share one copy.
export const CUSTOM_TITLE_MIN = 2;
export const CUSTOM_SHORT_DESCRIPTION_MIN = 10;
export const CUSTOM_SECTION_TITLE_MIN = 2;
export const CUSTOM_ENTRY_TITLE_MIN = 2;
export const CUSTOM_ENTRY_CONTENT_MIN = 10;

/** Backend permission identifiers. These must match the API exactly. */
export const CUSTOM_PERMISSIONS = {
  view: "view_custom",
  create: "create_custom",
  edit: "edit_custom",
  delete: "delete_custom",
  moderate: "moderate_custom",
} as const;

// ---------------------------------------------------------------------------
// Filter vocabulary
// ---------------------------------------------------------------------------

/** Dropdown option shape shared by the toolbar and status badge. */
export type FilterOption = {
  labelKey?: string;
  label: string;
  value: string;
};

/** Category options always carry a translation key; values are contract literals. */
export type CustomCategoryOption = {
  value: string;
  labelKey: string;
  label: string;
};

export const CUSTOM_CATEGORY_OPTIONS: CustomCategoryOption[] = [
  {
    value: "",
    labelKey: "customs.filters.allCategories",
    label: "All",
  },
  {
    value: "ceremonies_and_rites",
    labelKey: "customs.categories.ceremoniesAndRites",
    label: "Ceremonies & Rites",
  },
  {
    value: "festivals_and_celebrations",
    labelKey: "customs.categories.festivalsAndCelebrations",
    label: "Festivals & Celebrations",
  },
  {
    value: "food_and_cuisine",
    labelKey: "customs.categories.foodAndCuisine",
    label: "Food & Cuisine",
  },
  {
    value: "clothing_and_attire",
    labelKey: "customs.categories.clothingAndAttire",
    label: "Clothing & Attire",
  },
  {
    value: "language_and_proverbs",
    labelKey: "customs.categories.languageAndProverbs",
    label: "Language & Proverbs",
  },
  {
    value: "arts_and_crafts",
    labelKey: "customs.categories.artsAndCrafts",
    label: "Arts & Crafts",
  },
  {
    value: "beliefs_and_spirituality",
    labelKey: "customs.categories.beliefsAndSpirituality",
    label: "Beliefs & Spirituality",
  },
  {
    value: "social_norms_and_etiquette",
    labelKey: "customs.categories.socialNormsAndEtiquette",
    label: "Social Norms & Etiquette",
  },
];

export function customCategoryOption(
  value: string | null | undefined,
): CustomCategoryOption | undefined {
  return CUSTOM_CATEGORY_OPTIONS.find((option) => option.value === (value ?? ""));
}

/** Subcategory values are the API literals themselves and are not translated. */
export function customSubcategoryOptions(category?: string | null): FilterOption[] {
  const values =
    category && category in CUSTOM_SUBCATEGORIES
      ? CUSTOM_SUBCATEGORIES[category as CustomCategory]
      : CUSTOM_ALL_SUBCATEGORIES;

  return [
    {
      labelKey: "customs.filters.allSubcategories",
      label: "All",
      value: "",
    },
    ...values.map((value) => ({ label: value, value })),
  ];
}

export const CUSTOM_STATUS_OPTIONS: FilterOption[] = [
  {
    value: "pending",
    labelKey: "common.dictionary.pending",
    label: "Pending",
  },
  {
    value: "approved",
    labelKey: "common.approved",
    label: "Approved",
  },
  {
    value: "rejected",
    labelKey: "common.dictionary.rejected",
    label: "Rejected",
  },
];

export const CUSTOM_STATUS_FILTER_OPTIONS: FilterOption[] = [
  {
    value: "",
    labelKey: "common.all",
    label: "All",
  },
  ...CUSTOM_STATUS_OPTIONS,
];

export const CUSTOM_SORT_OPTIONS: FilterOption[] = [
  {
    value: "",
    labelKey: "common.sortDefault",
    label: "Default order",
  },
  {
    value: "title",
    labelKey: "common.sortTitleAZ",
    label: "Title (A–Z)",
  },
  {
    value: "createdAt",
    labelKey: "common.sortNewestFirst",
    label: "Newest first",
  },
];

/** Direction paired with each non-blank sort field. */
export const CUSTOM_SORT_DIR: Record<string, string> = {
  title: "ASC",
  createdAt: "DESC",
  updatedAt: "DESC",
};

export const CUSTOM_SORT_DIR_OPTIONS: FilterOption[] = [
  { value: "ASC", labelKey: "customs.sort.oldestFirst", label: "Oldest first" },
  { value: "DESC", labelKey: "customs.sort.newestFirst", label: "Newest first" },
];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export const CUSTOMS_LIST_PATH = "/guonopedia/customs";
export const CUSTOMS_ADD_PATH = `${CUSTOMS_LIST_PATH}/add`;

export function customDetailHref(id: string): string {
  return `${CUSTOMS_LIST_PATH}/${id}`;
}

export function customEditHref(id: string): string {
  return `${CUSTOMS_LIST_PATH}/${id}/edit`;
}

export const STORAGE_KEY_USERS_PAGE = "users_page";
export const STORAGE_KEY_USERS_SEARCH = "users_search";
export const STORAGE_KEY_USERS_ROLE = "users_role_filter";
export const STORAGE_KEY_USERS_STATUS = "users_status_filter";
export const STORAGE_KEY_USERS_SORT_BY = "users_sort_by";
export const STORAGE_KEY_USERS_SORT_ORDER = "users_sort_order";
export const STORAGE_KEY_CONTRIBUTOR_STATUS = "contributors_status_filter";
export const STORAGE_KEY_CONTRIBUTOR_SORT_BY = "contributors_sort_by";
export const STORAGE_KEY_CONTRIBUTOR_SORT_ORDER = "contributors_sort_order";

export const USERS_LIST_LIMIT = 8;
export const USERS_SEARCH_DEBOUNCE_MS = 400;
export const REASON_MAX_LENGTH = 500;

export interface FilterOption {
  value: string;
  /** Raw display text (status list) or translation key (role list) — rendered as-is by each consumer. */
  label: string;
  /** Optional i18n key; consumers with `t` should prefer it over `label`. */
  labelKey?: string;
}

export const SORT_BY_OPTIONS: FilterOption[] = [
  { value: "", label: "Default order", labelKey: "common.sortDefault" },
  { value: "email", label: "Email (A–Z)", labelKey: "common.sortEmailAZ" },
  { value: "username", label: "Username (A–Z)", labelKey: "common.sortUsernameAZ" },
  { value: "name", label: "First name (A–Z)", labelKey: "common.sortFirstNameAZ" },
];

export const SORT_ORDER_OPTIONS: FilterOption[] = [
  { value: "ASC", label: "Ascending" },
  { value: "DESC", label: "Descending" },
];

export const STATUS_FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "suspended", label: "Suspended" },
  { value: "inactive", label: "Inactive" },
];

export const CONTRIBUTOR_STATUS_FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "All", labelKey: "common.all" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
];

/** Contributor applications have their own sort vocabulary (default: createdAt). */
export const CONTRIBUTOR_SORT_BY_OPTIONS: FilterOption[] = [
  { value: "", label: "Default order", labelKey: "common.sortDefault" },
  { value: "createdAt", label: "Newest first", labelKey: "common.sortNewestFirst" },
];

/** Direction paired with each contributor sort field. */
export const CONTRIBUTOR_SORT_DIR: Record<string, string> = {
  createdAt: "DESC",
};

export const ROLE_FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "common.allRoles" },
  { value: "user", label: "common.users" },
  { value: "admin", label: "common.admin" },
  { value: "contributor", label: "common.contributors" },
];

export const ADMIN_ROLE_FILTER_OPTIONS: FilterOption[] = [
  { value: "user", label: "common.users" },
  { value: "contributor", label: "common.contributors" },
];

const ALLOWED_ROLE_FILTERS = new Set(
  ROLE_FILTER_OPTIONS.map((o) => o.value),
);

/**
 * Every scope we know how to label, including scopes that are no longer
 * offered as filters (`lyrics`, `education`). Existing records keep a
 * readable name instead of a raw slug.
 */
export const CONTRIBUTOR_SCOPE_LABELS: Record<
  string,
  { label: string; labelKey: string }
> = {
  lyrics: { label: "Lyrics", labelKey: "common.contributorScopes.lyrics" },
  customs: { label: "Customs", labelKey: "common.contributorScopes.customs" },
  folktales: { label: "Folktales", labelKey: "common.contributorScopes.folktales" },
  dictionary: {
    label: "Dictionary",
    labelKey: "common.contributorScopes.dictionary",
  },
  name: { label: "Names", labelKey: "common.contributorScopes.name" },
  figure: { label: "Figures", labelKey: "common.contributorScopes.figure" },
  place: { label: "Places", labelKey: "common.contributorScopes.place" },
  expression: {
    label: "Expressions",
    labelKey: "common.contributorScopes.expression",
  },
  culture: { label: "Culture", labelKey: "common.contributorScopes.culture" },
  community: {
    label: "Community",
    labelKey: "common.contributorScopes.community",
  },
  music: { label: "Music", labelKey: "common.contributorScopes.music" },
  education: {
    label: "Education",
    labelKey: "common.contributorScopes.education",
  },
  other: { label: "Other", labelKey: "common.contributorScopes.other" },
};

/** Scopes that are currently contributable and offered in filters. */
const AVAILABLE_CONTRIBUTOR_SCOPE_FILTERS = new Set([
  "dictionary",
  "name",
  "figure",
  "place",
  "customs",
  "folktales",
  "expression",
]);

export const CONTRIBUTOR_SCOPE_OPTIONS: FilterOption[] = Object.entries(
  CONTRIBUTOR_SCOPE_LABELS,
)
  .filter(([value]) => AVAILABLE_CONTRIBUTOR_SCOPE_FILTERS.has(value))
  .map(([value, meta]) => ({
    value,
    label: meta.label,
    labelKey: meta.labelKey,
  }));

export function getContributorScopeLabel(
  scope: string | null | undefined,
  t: (key: string, fallback?: string) => string,
): string {
  if (!scope) return t("common.general", "General");
  const meta = CONTRIBUTOR_SCOPE_LABELS[scope];
  if (meta) return t(meta.labelKey, meta.label);
  return scope.replace(/_/g, " ");
}

export function sanitizeRoleFilter(role: string | null | undefined): string {
  if (!role || !ALLOWED_ROLE_FILTERS.has(role)) return DEFAULT_ROLE_FILTER;
  return role;
}

export const DEFAULT_ROLE_FILTER = "all";
export const RESTRICTED_ROLE_FILTER = "user";

export interface PermissionCategory {
  key: string;
  title: string;
  toggleKey?: string;
}

export const ADMIN_PERMISSION_CATEGORIES: PermissionCategory[] = [
  { key: "user", title: "common.userManagement" },
  { key: "province", title: "common.provinceManagement" },
  { key: "dictionary", title: "common.dictionaryManagement" },
  { key: "town", title: "common.townManagement" },
  { key: "place", title: "common.placeManagement" },
  { key: "figure", title: "common.figureManagement" },
  { key: "name", title: "common.nameManagement" },
  { key: "custom", title: "common.customsManagement" },
  { key: "folktale", title: "common.folktaleManagement" },
  { key: "community", title: "common.communityManagement" },
  { key: "expression", title: "common.expressionManagement" },
  { key: "expression_theme", title: "common.expressionThemeManagement" },
  { key: "class", title: "common.classManagement" },
  { key: "donation", title: "common.donationManagement" },
  { key: "settings", title: "common.settingsManagement" },
  { key: "admin", title: "common.adminManagement" },
];

export const CONTRIBUTOR_PERMISSION_CATEGORIES: PermissionCategory[] = [
  { key: "province", title: "common.provinceManagement" },
  { key: "dictionary", title: "common.dictionaryManagement" },
  { key: "user", title: "common.sportsManagement", toggleKey: "user" },
  { key: "user", title: "common.guonopediaManagement", toggleKey: "user" },
];

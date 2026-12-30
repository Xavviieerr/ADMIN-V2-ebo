import type {
  ScopeContributionConfig,
  ScopeContributionQuery,
  ScopeContributionScope,
  ScopeContributionSortOption,
  ScopeContributionStatusOption,
} from "./types";
import { SCOPE_CONTRIBUTION_SCOPES } from "./types";

const ALL_STATUS: ScopeContributionStatusOption = {
  value: "",
  labelKey: "common.all",
  label: "All",
};

const STATUS = {
  pending: {
    value: "pending",
    labelKey: "common.dictionary.pending",
    label: "Pending",
  },
  approved: {
    value: "approved",
    labelKey: "common.approved",
    label: "Approved",
  },
  rejected: {
    value: "rejected",
    labelKey: "common.dictionary.rejected",
    label: "Rejected",
  },
  inReview: {
    value: "in-review",
    labelKey: "common.dictionary.inReview",
    label: "In review",
  },
  draft: {
    value: "draft",
    labelKey: "common.draft",
    label: "Draft",
  },
  archived: {
    value: "archived",
    labelKey: "common.archived",
    label: "Archived",
  },
} satisfies Record<string, ScopeContributionStatusOption>;

const SORT = {
  newest: {
    value: "newest",
    labelKey: "common.sortNewestFirst",
    label: "Newest first",
  },
  oldest: {
    value: "oldest",
    labelKey: "common.sortOldestFirst",
    label: "Oldest first",
  },
  name: {
    value: "name",
    labelKey: "common.sortNameAZ",
    label: "Name (A-Z)",
  },
  title: {
    value: "title",
    labelKey: "common.sortTitleAZ",
    label: "Title (A-Z)",
  },
  words: {
    value: "words",
    labelKey: "common.sortWordsAZ",
    label: "Words (A-Z)",
  },
  updated: {
    value: "updated",
    labelKey: "common.sortRecentlyUpdated",
    label: "Recently updated",
  },
  text: {
    value: "text",
    labelKey: "common.sortTextAZ",
    label: "Text (A-Z)",
  },
} satisfies Record<string, ScopeContributionSortOption>;

const DEFAULT_LIMIT = 10;

function createConfig(
  scope: ScopeContributionScope,
  labelKey: string,
  label: string,
  statuses: ScopeContributionStatusOption[],
  sorts: ScopeContributionSortOption[],
): ScopeContributionConfig {
  return {
    scope,
    labelKey,
    label,
    limit: DEFAULT_LIMIT,
    defaultSort: SORT.newest.value,
    statusOptions: [ALL_STATUS, ...statuses],
    sortOptions: sorts,
  };
}

const CONFIGS: Record<ScopeContributionScope, ScopeContributionConfig> = {
  dictionary: createConfig(
    "dictionary",
    "common.contributorScopes.dictionary",
    "Dictionary",
    [STATUS.pending, STATUS.approved, STATUS.rejected, STATUS.inReview],
    [SORT.newest, SORT.oldest, SORT.words, SORT.updated],
  ),
  name: createConfig(
    "name",
    "common.contributorScopes.name",
    "Names",
    [STATUS.pending, STATUS.approved, STATUS.rejected],
    [SORT.newest, SORT.oldest, SORT.name],
  ),
  figure: createConfig(
    "figure",
    "common.contributorScopes.figure",
    "Figures",
    [STATUS.pending, STATUS.approved, STATUS.rejected],
    [SORT.newest, SORT.oldest, SORT.name],
  ),
  place: createConfig(
    "place",
    "common.contributorScopes.place",
    "Places",
    [STATUS.pending, STATUS.approved, STATUS.rejected],
    [SORT.newest, SORT.oldest, SORT.name],
  ),
  customs: createConfig(
    "customs",
    "common.contributorScopes.customs",
    "Customs",
    [STATUS.pending, STATUS.approved, STATUS.rejected],
    [SORT.newest, SORT.oldest, SORT.title],
  ),
  folktales: createConfig(
    "folktales",
    "common.contributorScopes.folktales",
    "Folktales",
    [
      STATUS.draft,
      STATUS.pending,
      STATUS.approved,
      STATUS.rejected,
      STATUS.archived,
    ],
    [SORT.newest, SORT.oldest, SORT.title],
  ),
  expression: createConfig(
    "expression",
    "common.contributorScopes.expression",
    "Expressions",
    [
      STATUS.draft,
      STATUS.pending,
      STATUS.approved,
      STATUS.rejected,
      STATUS.archived,
    ],
    [SORT.newest, SORT.oldest, SORT.text],
  ),
};

export function isScopeContributionScope(
  scope: string | null | undefined,
): scope is ScopeContributionScope {
  return Boolean(
    scope &&
      (SCOPE_CONTRIBUTION_SCOPES as readonly string[]).includes(scope),
  );
}

export function getScopeContributionConfig(
  scope: string | null | undefined,
): ScopeContributionConfig | null {
  if (!isScopeContributionScope(scope)) return null;
  return CONFIGS[scope];
}

export function parseScopeContributionQuery(
  searchParams: Record<string, string | string[] | undefined>,
  config: ScopeContributionConfig,
): ScopeContributionQuery {
  const read = (key: string): string => {
    const raw = searchParams[key];
    return Array.isArray(raw) ? (raw[0] ?? "") : (raw ?? "");
  };

  const search = read("search").trim();
  const rawStatus = read("status");
  const status = config.statusOptions.some((option) => option.value === rawStatus)
    ? rawStatus
    : "";
  const rawSort = read("sort");
  const sort = config.sortOptions.some((option) => option.value === rawSort)
    ? rawSort
    : config.defaultSort;
  const parsedPage = Number.parseInt(read("page") || "1", 10);
  const page =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  return { search, status, sort, page };
}

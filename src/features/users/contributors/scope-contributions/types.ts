export const SCOPE_CONTRIBUTION_SCOPES = [
  "dictionary",
  "name",
  "figure",
  "place",
  "customs",
  "folktales",
  "expression",
] as const;

export type ScopeContributionScope = (typeof SCOPE_CONTRIBUTION_SCOPES)[number];

export type ScopeContributionStatusOption = {
  value: string;
  labelKey: string;
  label: string;
};

export type ScopeContributionSortOption = {
  value: string;
  labelKey: string;
  label: string;
};

export type ScopeContributionConfig = {
  scope: ScopeContributionScope;
  labelKey: string;
  label: string;
  limit: number;
  defaultSort: string;
  statusOptions: ScopeContributionStatusOption[];
  sortOptions: ScopeContributionSortOption[];
};

export type ScopeContributionQuery = {
  search: string;
  status: string;
  sort: string;
  page: number;
};

export type ScopeContributionRow = {
  id: string;
  title: string;
  subtitle?: string | null;
  meta?: string | null;
  status: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  detailHref: string;
};

export type ScopeContributionListData = {
  rows: ScopeContributionRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

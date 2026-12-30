import { fetchWords } from "@/features/dictionary/lib/browse/fetch-all-words";
import type { SingleWord } from "@/features/dictionary/lib/types";
import { fetchNames } from "@/features/names/api/names";
import type { NameListItem } from "@/features/names/model/types";
import { fetchFiguresList } from "@/features/figures/api/figures";
import type { FigureListItem } from "@/features/figures/model/types";
import { fetchPlacesList } from "@/features/places/api/places";
import type { PlaceListItem } from "@/features/places/model/types";
import { fetchCustomsList } from "@/features/customs/api/customs";
import type { CustomListItem } from "@/features/customs/model/types";
import { fetchFolktalesList } from "@/features/folktales/api/folktales";
import type { FolktaleListItem } from "@/features/folktales/model/types";
import {
  enrichExpressionListItems,
  fetchExpressionsList,
} from "@/features/expressions/api/expressions";
import type { ExpressionListItem } from "@/features/expressions/model/types";
import { getExpressionSubmitterId } from "@/features/expressions/model/actors";
import type {
  ScopeContributionConfig,
  ScopeContributionListData,
  ScopeContributionQuery,
  ScopeContributionRow,
} from "./types";

const FETCH_ALL_PAGE_SIZE = 100;

type SortMapping = {
  sortBy: string;
  sortDir: "ASC" | "DESC";
};

function normalizeLimit(limit: number): number {
  return limit > 0 ? limit : 10;
}

function buildListData(
  rows: ScopeContributionRow[],
  total: number,
  page: number,
  limit: number,
): ScopeContributionListData {
  const safeLimit = normalizeLimit(limit);
  const safePage = page >= 1 ? Math.floor(page) : 1;
  const safeTotal = Math.max(0, total);
  return {
    rows,
    total: safeTotal,
    page: safePage,
    limit: safeLimit,
    totalPages: safeTotal > 0 ? Math.ceil(safeTotal / safeLimit) : 0,
  };
}

function findSort(
  map: Record<string, SortMapping>,
  sort: string,
  defaultSort: string,
): SortMapping {
  return (
    map[sort] ??
    map[defaultSort] ??
    map.newest ?? { sortBy: "createdAt", sortDir: "DESC" }
  );
}

function matchesSearch(
  values: Array<string | null | undefined>,
  search: string,
): boolean {
  if (!search) return true;
  const needle = search.toLowerCase();
  return values.some((value) =>
    (value ?? "").toLowerCase().includes(needle),
  );
}

function compareDates(
  left: string | null | undefined,
  right: string | null | undefined,
): number {
  const leftTime = left ? Date.parse(left) : 0;
  const rightTime = right ? Date.parse(right) : 0;
  if (Number.isNaN(leftTime) && Number.isNaN(rightTime)) return 0;
  if (Number.isNaN(leftTime)) return -1;
  if (Number.isNaN(rightTime)) return 1;
  return leftTime - rightTime;
}

function paginateLocal<T>(
  items: T[],
  page: number,
  limit: number,
): { items: T[]; total: number } {
  const safeLimit = normalizeLimit(limit);
  const safePage = page >= 1 ? Math.floor(page) : 1;
  const start = (safePage - 1) * safeLimit;
  return {
    items: items.slice(start, start + safeLimit),
    total: items.length,
  };
}

async function fetchAllFolktales(
  token: string | null,
): Promise<FolktaleListItem[]> {
  const first = await fetchFolktalesList(
    { page: 1, limit: FETCH_ALL_PAGE_SIZE },
    token,
  );
  const items = [...(first.items ?? [])];
  const totalPages = Number(first.totalPages) || 0;
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchFolktalesList(
      { page, limit: FETCH_ALL_PAGE_SIZE },
      token,
    );
    items.push(...(next.items ?? []));
  }
  return items;
}

async function fetchAllExpressions(
  token: string | null,
): Promise<ExpressionListItem[]> {
  const first = await fetchExpressionsList(
    { page: 1, limit: FETCH_ALL_PAGE_SIZE },
    token,
  );
  const items = [...(first.items ?? [])];
  const totalPages = Number(first.totalPages) || 0;
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchExpressionsList(
      { page, limit: FETCH_ALL_PAGE_SIZE },
      token,
    );
    items.push(...(next.items ?? []));
  }
  if (items.length === 0) return [];
  return enrichExpressionListItems(items, token);
}

async function loadDictionaryRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const sortMap: Record<string, SortMapping> = {
    newest: { sortBy: "createdAt", sortDir: "DESC" },
    oldest: { sortBy: "createdAt", sortDir: "ASC" },
    words: { sortBy: "ota", sortDir: "ASC" },
    updated: { sortBy: "updatedAt", sortDir: "DESC" },
  };
  const sort = findSort(sortMap, query.sort, config.defaultSort);

  const result = await fetchWords({
    token: token ?? "",
    page: String(query.page),
    search: query.search,
    type: "",
    status: query.status,
    createdBy: userId,
    sortBy: sort.sortBy,
    sortDir: sort.sortDir,
  });
  if (result.error) throw new Error(result.error);

  const items = (result.data ?? []) as SingleWord[];
  const pagination = result.pagination;
  const rows = items.map<ScopeContributionRow>((entry) => ({
    id: entry.id,
    title: entry.ota ?? "",
    subtitle: entry.oho?.[0]?.oto || null,
    status: entry.status,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    detailHref: `/guonopedia/dictionary/${entry.id}`,
  }));

  const total = Number(pagination?.totalItems) || items.length;
  const page = Number(pagination?.page) || query.page;
  const limit = Number(pagination?.limit) || config.limit;
  const totalPages =
    Number(pagination?.totalPages) ||
    (total > 0 ? Math.ceil(total / normalizeLimit(limit)) : 0);

  return {
    rows,
    total,
    page,
    limit: normalizeLimit(limit),
    totalPages,
  };
}

async function loadNameRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const sortMap: Record<string, SortMapping> = {
    newest: { sortBy: "createdAt", sortDir: "DESC" },
    oldest: { sortBy: "createdAt", sortDir: "ASC" },
    name: { sortBy: "name", sortDir: "ASC" },
  };
  const sort = findSort(sortMap, query.sort, config.defaultSort);

  const data = await fetchNames(
    {
      page: query.page,
      limit: config.limit,
      search: query.search || undefined,
      status: query.status || undefined,
      createdBy: userId,
      sortBy: sort.sortBy,
      sortDir: sort.sortDir,
    },
    token,
  );

  const items = data.items ?? [];
  const rows = items.map<ScopeContributionRow>((item: NameListItem) => ({
    id: item.id,
    title: item.name,
    subtitle: item.meaning || item.culturalSignificance || null,
    meta: item.nameType || null,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailHref: `/guonopedia/names/${item.id}`,
  }));

  return buildListData(
    rows,
    Number(data.total) || 0,
    Number(data.page) || query.page,
    Number(data.limit) || config.limit,
  );
}

async function loadFigureRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const sortMap: Record<string, SortMapping> = {
    newest: { sortBy: "createdAt", sortDir: "DESC" },
    oldest: { sortBy: "createdAt", sortDir: "ASC" },
    name: { sortBy: "fullName", sortDir: "ASC" },
  };
  const sort = findSort(sortMap, query.sort, config.defaultSort);

  const data = await fetchFiguresList(
    {
      page: query.page,
      limit: config.limit,
      search: query.search || undefined,
      status: query.status || undefined,
      createdBy: userId,
      sortBy: sort.sortBy,
      sortDir: sort.sortDir,
    },
    token,
  );

  const items = data.items ?? [];
  const rows = items.map<ScopeContributionRow>((item: FigureListItem) => ({
    id: item.id,
    title: item.fullName,
    subtitle: item.shortBio || item.introBio || null,
    meta: item.occupation || null,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailHref: `/guonopedia/figures/${item.id}`,
  }));

  return buildListData(
    rows,
    Number(data.total) || 0,
    Number(data.page) || query.page,
    Number(data.limit) || config.limit,
  );
}

async function loadPlaceRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const sortMap: Record<string, SortMapping> = {
    newest: { sortBy: "createdAt", sortDir: "DESC" },
    oldest: { sortBy: "createdAt", sortDir: "ASC" },
    name: { sortBy: "name", sortDir: "ASC" },
  };
  const sort = findSort(sortMap, query.sort, config.defaultSort);

  const data = await fetchPlacesList(
    {
      page: query.page,
      limit: config.limit,
      search: query.search || undefined,
      status: query.status || undefined,
      createdBy: userId,
      sortBy: sort.sortBy,
      sortDir: sort.sortDir,
    },
    token,
  );

  const items = data.items ?? [];
  const rows = items.map<ScopeContributionRow>((item: PlaceListItem) => ({
    id: item.id,
    title: item.name,
    subtitle: item.description || null,
    meta: item.type || null,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailHref: `/guonopedia/places/${item.id}`,
  }));

  return buildListData(
    rows,
    Number(data.total) || 0,
    Number(data.page) || query.page,
    Number(data.limit) || config.limit,
  );
}

async function loadCustomsRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const sortMap: Record<string, SortMapping> = {
    newest: { sortBy: "createdAt", sortDir: "DESC" },
    oldest: { sortBy: "createdAt", sortDir: "ASC" },
    title: { sortBy: "title", sortDir: "ASC" },
  };
  const sort = findSort(sortMap, query.sort, config.defaultSort);

  const data = await fetchCustomsList(
    {
      page: query.page,
      limit: config.limit,
      search: query.search || undefined,
      status: query.status || undefined,
      createdBy: userId,
      sortBy: sort.sortBy,
      sortDir: sort.sortDir,
    },
    token,
  );

  const items = data.items ?? [];
  const rows = items.map<ScopeContributionRow>((item: CustomListItem) => ({
    id: item.id,
    title: item.title,
    subtitle: item.localTitle || item.shortDescription || null,
    meta: item.category || null,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailHref: `/guonopedia/customs/${item.id}`,
  }));

  return buildListData(
    rows,
    Number(data.total) || 0,
    Number(data.page) || query.page,
    Number(data.limit) || config.limit,
  );
}

async function loadFolktalesRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const all = await fetchAllFolktales(token);
  const filtered = all
    .filter((item) => item.submittedById === userId)
    .filter((item) => !query.status || item.status === query.status)
    .filter((item) =>
      matchesSearch([item.title, item.summary], query.search),
    );

  const sorted = [...filtered].sort((a, b) => {
    if (query.sort === "oldest") {
      return compareDates(a.createdAt, b.createdAt);
    }
    if (query.sort === "title") {
      return (a.title ?? "").localeCompare(b.title ?? "");
    }
    return compareDates(b.createdAt, a.createdAt);
  });

  const page = paginateLocal(sorted, query.page, config.limit);
  const rows = page.items.map<ScopeContributionRow>((item) => ({
    id: item.id,
    title: item.title,
    subtitle: item.summary || null,
    meta: item.type || null,
    status: item.status,
    createdAt: item.createdAt,
    detailHref: `/guonopedia/folktales/${item.id}`,
  }));

  return buildListData(rows, page.total, query.page, config.limit);
}

async function loadExpressionRows(
  userId: string,
  token: string | null,
  config: ScopeContributionConfig,
  query: ScopeContributionQuery,
): Promise<ScopeContributionListData> {
  const all = await fetchAllExpressions(token);
  const filtered = all
    .filter((item) => getExpressionSubmitterId(item) === userId)
    .filter((item) => !query.status || item.status === query.status)
    .filter((item) =>
      matchesSearch([item.text, item.meaning, item.answer], query.search),
    );

  const sorted = [...filtered].sort((a, b) => {
    if (query.sort === "oldest") {
      return compareDates(a.createdAt, b.createdAt);
    }
    if (query.sort === "text") {
      return (a.text ?? "").localeCompare(b.text ?? "");
    }
    return compareDates(b.createdAt, a.createdAt);
  });

  const page = paginateLocal(sorted, query.page, config.limit);
  const rows = page.items.map<ScopeContributionRow>((item) => ({
    id: item.id,
    title: item.text,
    subtitle: item.meaning || item.answer || null,
    meta: item.kind || null,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    detailHref: `/guonopedia/expressions/${item.id}`,
  }));

  return buildListData(rows, page.total, query.page, config.limit);
}

export async function loadScopeContributions({
  scope,
  userId,
  token,
  config,
  query,
}: {
  scope: string;
  userId: string;
  token: string | null;
  config: ScopeContributionConfig;
  query: ScopeContributionQuery;
}): Promise<ScopeContributionListData> {
  switch (scope) {
    case "dictionary":
      return loadDictionaryRows(userId, token, config, query);
    case "name":
      return loadNameRows(userId, token, config, query);
    case "figure":
      return loadFigureRows(userId, token, config, query);
    case "place":
      return loadPlaceRows(userId, token, config, query);
    case "customs":
      return loadCustomsRows(userId, token, config, query);
    case "folktales":
      return loadFolktalesRows(userId, token, config, query);
    case "expression":
      return loadExpressionRows(userId, token, config, query);
    default:
      throw new Error("Unsupported contributor scope");
  }
}

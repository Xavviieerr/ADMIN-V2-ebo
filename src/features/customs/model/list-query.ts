// Sanitising and URL building for the customs list.
//
// The backend is strict: unknown `sortDir` values 400, unknown categories /
// subcategories 400, and unsupported statuses are rejected. `sortBy=title` is
// silently ignored. Everything is normalised here so the server page and the
// toolbar share one source of truth.

import {
  CUSTOM_ALL_SUBCATEGORIES,
  CUSTOM_CATEGORIES,
  CUSTOM_SORT_BY,
  CUSTOM_SORT_DIRS,
  CUSTOM_STATUSES,
  CUSTOMS_LIST_PATH,
  type CustomSortBy,
  type CustomSortDir,
} from "./constants";
import type { CustomsListQuery, CustomsSearchParams, CustomsToolbarFilters } from "./types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Detail/edit route ids are UUIDs; anything else is treated as a 404. */
export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function safeCategory(value: string | undefined): string {
  return value && (CUSTOM_CATEGORIES as readonly string[]).includes(value) ? value : "";
}

function safeSubCategory(value: string | undefined): string {
  return value && CUSTOM_ALL_SUBCATEGORIES.includes(value) ? value : "";
}

function safeStatus(value: string | undefined): string {
  return value && (CUSTOM_STATUSES as readonly string[]).includes(value) ? value : "";
}

/** Normalise raw query params onto values the backend accepts. */
export function parseCustomsListQuery(searchParams: CustomsSearchParams): CustomsListQuery {
  const search = (searchParams.search ?? "").trim();
  const createdBy = isUuid(searchParams.createdBy) ? searchParams.createdBy : "";

  const sortBy = (CUSTOM_SORT_BY as readonly string[]).includes(searchParams.sortBy ?? "")
    ? (searchParams.sortBy as CustomSortBy)
    : "createdAt";
  const sortDir = (CUSTOM_SORT_DIRS as readonly string[]).includes(searchParams.sortDir ?? "")
    ? (searchParams.sortDir as CustomSortDir)
    : "DESC";

  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  return {
    search,
    category: safeCategory(searchParams.category),
    subCategory: safeSubCategory(searchParams.subCategory),
    status: safeStatus(searchParams.status),
    createdBy,
    sortBy,
    sortDir,
    page,
  };
}

/** Filter state read by the toolbar (URL → control values). */
export function readCustomsToolbarFilters(searchParams: URLSearchParams): CustomsToolbarFilters {
  return {
    search: searchParams.get("search") ?? "",
    category: safeCategory(searchParams.get("category") ?? undefined),
    subCategory: safeSubCategory(searchParams.get("subCategory") ?? undefined),
    status: safeStatus(searchParams.get("status") ?? undefined),
    sortBy: (CUSTOM_SORT_BY as readonly string[]).includes(searchParams.get("sortBy") ?? "")
      ? (searchParams.get("sortBy") as string)
      : "createdAt",
    sortDir: (CUSTOM_SORT_DIRS as readonly string[]).includes(searchParams.get("sortDir") ?? "")
      ? (searchParams.get("sortDir") as string)
      : "DESC",
  };
}

/**
 * List URL used when clamping an out-of-range page and by the toolbar. Only
 * non-default values are written so shared links stay readable.
 */
export function customsListHref(query: {
  search?: string;
  category?: string;
  subCategory?: string;
  status?: string;
  createdBy?: string;
  sortBy?: string;
  sortDir?: string;
  page: number;
}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.subCategory) params.set("subCategory", query.subCategory);
  if (query.status) params.set("status", query.status);
  if (query.createdBy) params.set("createdBy", query.createdBy);
  if (query.sortBy && query.sortBy !== "createdAt") params.set("sortBy", query.sortBy);
  if (query.sortDir && query.sortDir !== "DESC") params.set("sortDir", query.sortDir);
  params.set("page", String(query.page));
  return `${CUSTOMS_LIST_PATH}?${params.toString()}`;
}

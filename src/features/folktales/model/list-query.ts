// Sanitising and URL building for the folktales list.
//
// The backend accepts only page, limit, search, type and status. It has no
// sorting and rejects unknown query parameters, so this module deliberately
// contains no sort/createdBy helpers.

import {
  FOLKTALE_FILTER_STATUSES,
  FOLKTALE_STATUSES,
  FOLKTALE_TYPES,
  FOLKTALES_LIST_PATH,
} from "./constants";
import type {
  FolktalesListQuery,
  FolktalesSearchParams,
  FolktalesToolbarFilters,
} from "./types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Detail/edit route ids are UUIDs; anything else is treated as a 404. */
export function isUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

function safeType(value: string | undefined): string {
  return value && (FOLKTALE_TYPES as readonly string[]).includes(value) ? value : "";
}

function safeStatus(value: string | undefined): string {
  return value && (FOLKTALE_FILTER_STATUSES as readonly string[]).includes(value)
    ? value
    : "";
}

/** Normalise raw query params onto values the backend accepts. */
export function parseFolktalesListQuery(
  searchParams: FolktalesSearchParams,
): FolktalesListQuery {
  const search = (searchParams.search ?? "").trim();
  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  return {
    search,
    type: safeType(searchParams.type),
    status: safeStatus(searchParams.status),
    page,
  };
}

/** Filter state read by the toolbar (URL → control values). */
export function readFolktalesToolbarFilters(
  searchParams: URLSearchParams,
): FolktalesToolbarFilters {
  return {
    search: searchParams.get("search") ?? "",
    type: safeType(searchParams.get("type") ?? undefined),
    status: safeStatus(searchParams.get("status") ?? undefined),
  };
}

/**
 * List URL used when clamping an out-of-range page and by the toolbar. Only
 * non-default values are written so shared links stay readable.
 */
export function folktalesListHref(query: {
  search?: string;
  type?: string;
  status?: string;
  page: number;
}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.type) params.set("type", query.type);
  if (query.status) params.set("status", query.status);
  params.set("page", String(query.page));
  return `${FOLKTALES_LIST_PATH}?${params.toString()}`;
}

/** Accepts every status literal for display logic, not just filterable ones. */
export function isFolktaleStatus(value: string): boolean {
  return (FOLKTALE_STATUSES as readonly string[]).includes(value);
}

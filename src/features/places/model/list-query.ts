// Sanitising and URL building for the places list.
//
// The backend is strict: unknown `sortDir` values 400 and `in-review` status
// 500s, while unknown `sortBy` is silently ignored. Everything is normalised
// here so the server page and the toolbar share one source of truth.

import type { PlacesSearchParams, PlacesToolbarFilters } from "./types";
import { PLACES_LIST_PATH } from "./routes";

export const PLACE_VALID_SORT_BY = ["createdAt", "name"];
export const PLACE_VALID_SORT_DIR = ["ASC", "DESC", "asc", "desc"];
export const PLACE_VALID_STATUS = ["", "pending", "approved", "rejected"];

export type PlacesListQuery = {
  search: string;
  type: string;
  status: string;
  createdBy: string;
  sortBy: string;
  sortDir: string;
  page: number;
};

/** Normalise raw query params onto values the backend accepts. */
export function parsePlacesListQuery(searchParams: PlacesSearchParams): PlacesListQuery {
  const { search = "", type = "", status = "", createdBy = "" } = searchParams;

  const sortBy = PLACE_VALID_SORT_BY.includes(searchParams.sortBy ?? "")
    ? (searchParams.sortBy as string)
    : "";
  const sortDir = PLACE_VALID_SORT_DIR.includes(searchParams.sortDir ?? "")
    ? (searchParams.sortDir as string)
    : "";
  const safeStatus = PLACE_VALID_STATUS.includes(status) ? status : "";

  // Validate the page up front: non-numeric values 400 on the backend, so
  // normalize here instead of rendering impossible states.
  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  return { search, type, status: safeStatus, createdBy, sortBy, sortDir, page };
}

/** Filter state read by the toolbar (URL → control values). */
export function readPlacesToolbarFilters(
  searchParams: URLSearchParams,
): PlacesToolbarFilters {
  return {
    search: searchParams.get("search") ?? "",
    type: searchParams.get("type") ?? "",
    status: searchParams.get("status") ?? "",
    sortBy: PLACE_VALID_SORT_BY.includes(searchParams.get("sortBy") ?? "")
      ? (searchParams.get("sortBy") as string)
      : "",
    sortDir: PLACE_VALID_SORT_DIR.includes(searchParams.get("sortDir") ?? "")
      ? (searchParams.get("sortDir") as string)
      : "",
  };
}

/**
 * List URL used when clamping an out-of-range page. Mirrors the pre-refactor
 * redirect exactly: only non-empty filters are carried over.
 */
export function placesListHref(query: {
  search?: string;
  type?: string;
  status?: string;
  createdBy?: string;
  sortBy?: string;
  sortDir?: string;
  page: number;
}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.type) params.set("type", query.type);
  if (query.status) params.set("status", query.status);
  if (query.createdBy) params.set("createdBy", query.createdBy);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.sortDir) params.set("sortDir", query.sortDir);
  params.set("page", String(query.page));
  return `${PLACES_LIST_PATH}?${params.toString()}`;
}

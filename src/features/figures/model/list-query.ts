// Sanitising and URL building for the figures list.
//
// The backend is strict: unknown `sortDir` values 400 and `in-review` 500s,
// while unknown `sortBy` is silently ignored. Everything is normalised here so
// the server page and the toolbar share one source of truth.

import type { FiguresSearchParams, FiguresToolbarFilters } from "./types";
import { FIGURES_LIST_PATH } from "./routes";

// `updatedAt` is intentionally absent: sortBy=updatedAt returns 500 upstream.
export const FIGURE_VALID_SORT_BY = [
  "fullName",
  "createdAt",
  "dateOfBirth",
  "occupation",
  "status",
];
export const FIGURE_VALID_SORT_DIR = ["ASC", "DESC", "asc", "desc"];
export const FIGURE_VALID_STATUS = ["", "pending", "approved", "rejected"];

export type FiguresListQuery = {
  search: string;
  occupation: string;
  status: string;
  createdBy: string;
  sortBy: string;
  sortDir: string;
  page: number;
};

/** Normalise raw query params onto values the backend accepts. */
export function parseFiguresListQuery(searchParams: FiguresSearchParams): FiguresListQuery {
  const { search = "", status = "", createdBy = "" } = searchParams;
  const occupation = searchParams.occupation ?? searchParams.category ?? "";

  const sortBy = FIGURE_VALID_SORT_BY.includes(searchParams.sortBy ?? "")
    ? (searchParams.sortBy as string)
    : "";
  const sortDir = FIGURE_VALID_SORT_DIR.includes(searchParams.sortDir ?? "")
    ? (searchParams.sortDir as string)
    : "";
  const safeStatus = FIGURE_VALID_STATUS.includes(status) ? status : "";

  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  return { search, occupation, status: safeStatus, createdBy, sortBy, sortDir, page };
}

/** Filter state read by the toolbar (URL → control values). */
export function readFiguresToolbarFilters(
  searchParams: URLSearchParams,
): FiguresToolbarFilters {
  return {
    search: searchParams.get("search") ?? "",
    occupation: searchParams.get("occupation") ?? searchParams.get("category") ?? "",
    status: searchParams.get("status") ?? "",
    sortBy: FIGURE_VALID_SORT_BY.includes(searchParams.get("sortBy") ?? "")
      ? (searchParams.get("sortBy") as string)
      : "",
    sortDir: FIGURE_VALID_SORT_DIR.includes(searchParams.get("sortDir") ?? "")
      ? (searchParams.get("sortDir") as string)
      : "",
  };
}

/**
 * List URL used when clamping an out-of-range page. Mirrors the pre-refactor
 * redirect exactly: only non-empty filters are carried over.
 */
export function figuresListHref(query: {
  search?: string;
  occupation?: string;
  status?: string;
  createdBy?: string;
  sortBy?: string;
  sortDir?: string;
  page: number;
}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.occupation) params.set("occupation", query.occupation);
  if (query.status) params.set("status", query.status);
  if (query.createdBy) params.set("createdBy", query.createdBy);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.sortDir) params.set("sortDir", query.sortDir);
  params.set("page", String(query.page));
  return `${FIGURES_LIST_PATH}?${params.toString()}`;
}

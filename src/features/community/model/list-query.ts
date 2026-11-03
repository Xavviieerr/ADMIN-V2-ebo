// URL parsing and href building for the community moderation screen.
//
// The flags endpoint requires a supported status, so a missing or invalid
// `status` always falls back to `pending`. Unknown reasons are dropped rather
// than forwarded to the API.

import {
  COMMUNITY_LIST_PATH,
  COMMUNITY_REASONS,
  COMMUNITY_STATUSES,
  type CommunityReason,
  type CommunityStatus,
} from "./constants";
import type {
  CommunityListQuery,
  CommunitySearchParams,
  CommunityToolbarFilters,
} from "./types";

function safeStatus(value: string | undefined | null): CommunityStatus {
  return value && (COMMUNITY_STATUSES as readonly string[]).includes(value)
    ? (value as CommunityStatus)
    : "pending";
}

function safeReason(value: string | undefined | null): string {
  return value && (COMMUNITY_REASONS as readonly string[]).includes(value)
    ? (value as CommunityReason)
    : "";
}

function safePage(value: string | undefined | null): number {
  const parsed = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;
}

/** Normalise raw query params onto values the backend accepts. */
export function parseCommunityListQuery(
  searchParams: CommunitySearchParams,
): CommunityListQuery {
  return {
    page: safePage(searchParams.page),
    activityPage: safePage(searchParams.activityPage),
    search: (searchParams.search ?? "").trim(),
    status: safeStatus(searchParams.status),
    reason: safeReason(searchParams.reason),
  };
}

/** Filter state read by the toolbar (URL -> control values). */
export function readCommunityToolbarFilters(
  searchParams: URLSearchParams,
): CommunityToolbarFilters {
  return {
    search: searchParams.get("search") ?? "",
    status: safeStatus(searchParams.get("status")),
    reason: safeReason(searchParams.get("reason")),
  };
}

/**
 * List URL used when clamping an out-of-range page and by the toolbar. Only
 * non-default values are written so shared links stay readable.
 */
export function communityListHref(query: {
  search?: string;
  status?: string;
  reason?: string;
  page?: number;
  activityPage?: number;
}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status && query.status !== "pending") params.set("status", query.status);
  if (query.reason) params.set("reason", query.reason);
  if (query.activityPage && query.activityPage > 1) {
    params.set("activityPage", String(query.activityPage));
  }
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const encoded = params.toString();
  return encoded ? `${COMMUNITY_LIST_PATH}?${encoded}` : COMMUNITY_LIST_PATH;
}

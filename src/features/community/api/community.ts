// Ownership for all /community endpoints used by the admin dashboard.
//
// Verified contracts (development API):
// - GET /community/posts/flags returns { items, total, page, limit, totalPages,
//   hasNext, hasPrev }; each row carries `targetPost` with title/content/author.
// - GET /community/posts/flag-stats returns
//   { pendingReviews, processedToday, topIssues: [{ reason, count, percentage }] }.
// - PATCH /community/posts/flags/{id}/review accepts
//   { action, notes?, warnMessage? }.
// - DELETE /community/posts/{postId} is intentionally NOT used; removal is
//   represented by the review action `removed`.

import {
  COMMUNITY_ACTIVITY_LIMIT,
  COMMUNITY_LIST_LIMIT,
} from "../model/constants";
import type {
  CommunityFlagPage,
  CommunityFlagStats,
  CommunityPostPage,
  CommunityReviewInput,
  CommunityReviewResult,
} from "../model/types";
import { apiGet, apiSend, type ApiToken } from "./client";

export type FetchFlaggedContentParams = {
  page?: number;
  limit?: number;
  status: string;
  reason?: string;
  search?: string;
  contentType?: string;
};

function buildFlaggedContentQuery(params: FetchFlaggedContentParams): string {
  const query = new URLSearchParams({
    contentType: params.contentType || "post",
    status: params.status,
    page: String(params.page ?? 1),
    limit: String(params.limit ?? COMMUNITY_LIST_LIMIT),
  });
  if (params.reason) query.set("reason", params.reason);
  if (params.search) query.set("search", params.search);
  return query.toString();
}

export async function fetchFlaggedContent(
  params: FetchFlaggedContentParams,
  token: ApiToken,
): Promise<CommunityFlagPage> {
  return apiGet<CommunityFlagPage>(
    `/community/posts/flags?${buildFlaggedContentQuery(params)}`,
    token,
    "Failed to load flagged posts",
  );
}

export async function fetchCommunityFlagStats(
  token: ApiToken,
): Promise<CommunityFlagStats> {
  return apiGet<CommunityFlagStats>(
    "/community/posts/flag-stats",
    token,
    "Failed to load community statistics",
  );
}

export async function fetchRecentCommunityPosts(
  token: ApiToken,
  params: { page?: number; limit?: number } = {},
): Promise<CommunityPostPage> {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    limit: String(params.limit ?? COMMUNITY_ACTIVITY_LIMIT),
    sortDir: "DESC",
  });
  return apiGet<CommunityPostPage>(
    `/community/posts?${query.toString()}`,
    token,
    "Failed to load recent posts",
  );
}

export async function reviewCommunityFlag(
  flagId: string,
  input: CommunityReviewInput,
  token: ApiToken,
): Promise<CommunityReviewResult> {
  const payload: CommunityReviewInput = { action: input.action };
  if (input.notes) payload.notes = input.notes;
  if (input.warnMessage) payload.warnMessage = input.warnMessage;

  return apiSend<CommunityReviewResult>(
    `/community/posts/flags/${encodeURIComponent(flagId)}/review`,
    "PATCH",
    payload,
    token,
    "Failed to update this report",
  );
}

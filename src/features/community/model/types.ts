// Single ownership area for the Community moderation domain.
//
// Verified against the development API:
// - GET /community/posts/flags is the list endpoint (singular variants 404).
// - GET /community/posts/flag-stats is the stats endpoint.
// - GET /community/posts/{id} does NOT return the post content or media, so the
//   review drawer deliberately reuses the `targetPost` already present on the
//   flag list row instead of fetching the post again.
// - /community/posts/recent is unavailable; the activity feed uses the normal
//   paginated posts list.

import type { CommunityContentType, CommunityStatus } from "./constants";

export type CommunityUser = {
  id: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profilePictureUrl?: string | null;
};

export type CommunityTargetPost = {
  id: string;
  title: string | null;
  slug?: string | null;
  content: string | null;
  author: CommunityUser | null;
};

export type CommunityFlag = {
  id: string;
  reporter: CommunityUser | null;
  reporterId?: string;
  targetType: string;
  targetId: string;
  reason: string;
  description: string | null;
  status: CommunityStatus;
  notes: string | null;
  priority: string;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  targetPost: CommunityTargetPost | null;
};

export type CommunityFlagPage = {
  items: CommunityFlag[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type CommunityTopIssue = {
  reason: string;
  count: number;
  percentage: number;
};

export type CommunityFlagStats = {
  pendingReviews: number;
  processedToday: number;
  topIssues: CommunityTopIssue[];
};

export type CommunityPost = {
  id: string;
  title: string | null;
  content: string | null;
  viewCount?: number;
  viewsCount?: number;
  likeCount?: number;
  likesCount?: number;
  publishedAt?: string | null;
  createdAt?: string | null;
  author: CommunityUser | null;
  category?: { id: string; name: string } | null;
  tags?: string[];
};

export type CommunityPostPage = {
  items: CommunityPost[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type CommunityReviewAction =
  | "pending"
  | "reviewed"
  | "approved"
  | "removed"
  | "dismissed"
  | "warn_user";

export type CommunityReviewInput = {
  action: CommunityReviewAction;
  notes?: string;
  warnMessage?: string;
};

export type CommunityReviewResult = CommunityFlag | null;

export type CommunitySearchParams = {
  page?: string;
  activityPage?: string;
  search?: string;
  status?: string;
  reason?: string;
  contentType?: string;
};

export type CommunityListQuery = {
  page: number;
  activityPage: number;
  search: string;
  status: CommunityStatus;
  reason: string;
  contentType: CommunityContentType;
};

export type CommunityToolbarFilters = {
  search: string;
  status: string;
  reason: string;
  contentType: string;
};

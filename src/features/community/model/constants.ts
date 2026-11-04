// Community moderation vocabulary and shared literals.
//
// These values were verified against the development API. The list endpoint
// requires the plural `/community/posts/flags` path and accepts the statuses
// and reasons below.

export const COMMUNITY_LIST_PATH = "/community";

export const COMMUNITY_LIST_LIMIT = 10;
export const COMMUNITY_ACTIVITY_LIMIT = 10;
export const COMMUNITY_SEARCH_DEBOUNCE_MS = 450;

export const COMMUNITY_PERMISSIONS = {
  view: "view_community",
  moderate: "moderate_community",
} as const;

export const COMMUNITY_STATUSES = [
  "pending",
  "reviewed",
  "approved",
  "removed",
  "dismissed",
  "warn_user",
] as const;

export type CommunityStatus = (typeof COMMUNITY_STATUSES)[number];

export type CommunityModerationAction =
  | "approved"
  | "reviewed"
  | "dismissed"
  | "warn_user"
  | "removed";

export const COMMUNITY_REASONS = [
  "spam",
  "harassment",
  "hate_speech",
  "misinformation",
  "profanity",
  "nsfw",
  "other",
] as const;

export type CommunityReason = (typeof COMMUNITY_REASONS)[number];

export const COMMUNITY_PRIORITIES = ["low", "medium", "high"] as const;

export type CommunityPriority = (typeof COMMUNITY_PRIORITIES)[number];

export const COMMUNITY_CONTENT_TYPES = ["post", "comment"] as const;

export type CommunityContentType = (typeof COMMUNITY_CONTENT_TYPES)[number];

export type FilterOption = {
  labelKey?: string;
  label: string;
  value: string;
};

export const COMMUNITY_STATUS_OPTIONS: FilterOption[] = [
  {
    value: "pending",
    labelKey: "common.pending",
    label: "Pending",
  },
  {
    value: "reviewed",
    labelKey: "community.status.reviewed",
    label: "Reviewed",
  },
  {
    value: "approved",
    labelKey: "common.approved",
    label: "Approved",
  },
  {
    value: "removed",
    labelKey: "community.status.removed",
    label: "Removed",
  },
  {
    value: "dismissed",
    labelKey: "community.status.dismissed",
    label: "Dismissed",
  },
  {
    value: "warn_user",
    labelKey: "community.status.warnUser",
    label: "Warned user",
  },
];

export const COMMUNITY_REASON_OPTIONS: FilterOption[] = [
  {
    value: "",
    labelKey: "common.all",
    label: "All",
  },
  {
    value: "spam",
    labelKey: "community.reason.spam",
    label: "Spam",
  },
  {
    value: "harassment",
    labelKey: "community.reason.harassment",
    label: "Harassment",
  },
  {
    value: "hate_speech",
    labelKey: "community.reason.hateSpeech",
    label: "Hate speech",
  },
  {
    value: "misinformation",
    labelKey: "community.reason.misinformation",
    label: "Misinformation",
  },
  {
    value: "profanity",
    labelKey: "community.reason.profanity",
    label: "Profanity",
  },
  {
    value: "nsfw",
    labelKey: "community.reason.nsfw",
    label: "NSFW",
  },
  {
    value: "other",
    labelKey: "community.reason.other",
    label: "Other",
  },
];

export const COMMUNITY_CONTENT_TYPE_OPTIONS: FilterOption[] = [
  {
    value: "post",
    labelKey: "community.contentType.post",
    label: "Post",
  },
  {
    value: "comment",
    labelKey: "community.contentType.comment",
    label: "Comment",
  },
];

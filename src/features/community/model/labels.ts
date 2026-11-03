// Translation keys and static Tailwind classes for community badges.

import type { CommunityStatus } from "./constants";

export function reasonLabelKey(reason?: string | null): string {
  switch (reason) {
    case "spam":
      return "community.reason.spam";
    case "harassment":
      return "community.reason.harassment";
    case "hate_speech":
      return "community.reason.hateSpeech";
    case "misinformation":
      return "community.reason.misinformation";
    case "profanity":
      return "community.reason.profanity";
    case "nsfw":
      return "community.reason.nsfw";
    case "other":
      return "community.reason.other";
    default:
      return "community.reason.unknown";
  }
}

export function reasonLabelFallback(reason?: string | null): string {
  switch (reason) {
    case "spam":
      return "Spam";
    case "harassment":
      return "Harassment";
    case "hate_speech":
      return "Hate speech";
    case "misinformation":
      return "Misinformation";
    case "profanity":
      return "Profanity";
    case "nsfw":
      return "NSFW";
    case "other":
      return "Other";
    default:
      return "Unknown reason";
  }
}

export function reasonBadgeClass(reason?: string | null): string {
  switch (reason) {
    case "spam":
      return "border-amber-400/25 bg-amber-400/10 text-amber-200";
    case "harassment":
    case "hate_speech":
      return "border-red-400/25 bg-red-400/10 text-red-200";
    case "misinformation":
      return "border-orange-400/25 bg-orange-400/10 text-orange-200";
    case "profanity":
      return "border-yellow-400/25 bg-yellow-400/10 text-yellow-100";
    case "nsfw":
      return "border-pink-400/25 bg-pink-400/10 text-pink-200";
    default:
      return "border-white/10 bg-white/[0.04] text-gray-300";
  }
}

export function reasonBarClass(reason?: string | null): string {
  switch (reason) {
    case "spam":
      return "bg-amber-400";
    case "harassment":
    case "hate_speech":
      return "bg-red-400";
    case "misinformation":
      return "bg-orange-400";
    case "profanity":
      return "bg-yellow-400";
    case "nsfw":
      return "bg-pink-400";
    default:
      return "bg-gray-400";
  }
}

export function statusLabelKey(status?: string | null): string {
  switch (status) {
    case "pending":
      return "common.pending";
    case "approved":
      return "common.approved";
    case "reviewed":
      return "community.status.reviewed";
    case "removed":
      return "community.status.removed";
    case "dismissed":
      return "community.status.dismissed";
    case "warn_user":
      return "community.status.warnUser";
    default:
      return "community.status.unknown";
  }
}

export function statusLabelFallback(status?: string | null): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "approved":
      return "Approved";
    case "reviewed":
      return "Reviewed";
    case "removed":
      return "Removed";
    case "dismissed":
      return "Dismissed";
    case "warn_user":
      return "Warned user";
    default:
      return "Unknown";
  }
}

export function statusBadgeClass(status?: string | null): string {
  switch (status) {
    case "pending":
      return "border-amber-400/25 bg-amber-400/10 text-amber-200";
    case "reviewed":
      return "border-sky-400/25 bg-sky-400/10 text-sky-200";
    case "approved":
      return "border-emerald-400/25 bg-emerald-400/10 text-emerald-200";
    case "removed":
      return "border-red-400/25 bg-red-400/10 text-red-200";
    case "dismissed":
      return "border-white/10 bg-white/[0.04] text-gray-300";
    case "warn_user":
      return "border-violet-400/25 bg-violet-400/10 text-violet-200";
    default:
      return "border-white/10 bg-white/[0.04] text-gray-300";
  }
}

export function priorityLabelKey(priority?: string | null): string {
  switch (priority) {
    case "low":
      return "community.priority.low";
    case "medium":
      return "community.priority.medium";
    case "high":
      return "community.priority.high";
    default:
      return "community.priority.unknown";
  }
}

export function priorityLabelFallback(priority?: string | null): string {
  switch (priority) {
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
    default:
      return "Unknown priority";
  }
}

export function priorityBadgeClass(priority?: string | null): string {
  switch (priority) {
    case "low":
      return "border-white/10 bg-white/[0.04] text-gray-300";
    case "medium":
      return "border-amber-400/25 bg-amber-400/10 text-amber-200";
    case "high":
      return "border-red-400/25 bg-red-400/10 text-red-200";
    default:
      return "border-white/10 bg-white/[0.04] text-gray-300";
  }
}

export type { CommunityStatus };

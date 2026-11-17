import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { LocaleWrapper, PermissionGate } from "@/features/shared";
import type { FolktalesStats } from "../model/types";
import { FOLKTALES_ADD_PATH, FOLKTALE_PERMISSIONS } from "../model/constants";
import { formatNumber } from "../model/format";

function statusCount(stats: FolktalesStats | null, key: string): number {
  return stats?.byStatus?.[key] ?? 0;
}

/**
 * Every headline metric uses the same card so the row reads as one grid.
 * Views, plays and "live with audio" used to be icon tiles; they are ordinary
 * counters like the status cards, so they belong in the same list.
 */
const CARDS = [
  {
    key: "folktales.stats.total",
    fallback: "Total folktales",
    value: (stats: FolktalesStats | null) =>
      formatNumber(
        Object.values(stats?.byStatus ?? {}).reduce(
          (sum, count) => sum + (Number(count) || 0),
          0,
        ),
      ),
    captionKey: "folktales.stats.totalCaption",
    captionFallback: "Every folktale indexed on the platform, in any status",
  },
  {
    key: "common.approved",
    fallback: "Approved",
    value: (stats: FolktalesStats | null) => formatNumber(statusCount(stats, "approved")),
    captionKey: "folktales.stats.approvedCaption",
    captionFallback: "Live folktales visible to readers",
  },
  {
    key: "folktales.stats.pending",
    fallback: "Pending review",
    value: (stats: FolktalesStats | null) =>
      formatNumber(
        statusCount(stats, "pending") + statusCount(stats, "submitted"),
      ),
    captionKey: "folktales.stats.pendingCaption",
    captionFallback: "Awaiting moderation, including legacy submissions",
  },
  {
    key: "common.rejected",
    fallback: "Rejected",
    value: (stats: FolktalesStats | null) => formatNumber(statusCount(stats, "rejected")),
    captionKey: "folktales.stats.rejectedCaption",
    captionFallback: "Rejected folktales that can be revised and resubmitted",
  },
  {
    key: "folktales.stats.totalViews",
    fallback: "Total views",
    value: (stats: FolktalesStats | null) => formatNumber(stats?.totalViews),
    captionKey: "folktales.stats.totalViewsCaption",
    captionFallback: "Times readers have opened a folktale",
  },
  /*
  {
    key: "folktales.stats.totalPlays",
    fallback: "Audio plays",
    value: (stats: FolktalesStats | null) => formatNumber(stats?.totalPlays),
    captionKey: "folktales.stats.totalPlaysCaption",
    captionFallback: "Audio plays across published folktales",
  },
  {
    key: "folktales.stats.liveWithAudio",
    fallback: "Live folktales with audio",
    value: (stats: FolktalesStats | null) => formatNumber(stats?.liveWithAudio),
    captionKey: "folktales.stats.liveWithAudioCaption",
    captionFallback: "Published folktales that have a recording",
  },
  */
] as const;

const FolktalesStatsCards = ({ stats }: { stats: FolktalesStats | null }) => (
  <div className="flex flex-col gap-4 w-full">
    <div className="flex items-center justify-between max-sm:flex-col max-sm:items-start gap-4 w-full">
      <div className="flex flex-col gap-2 text-base">
        <h1 className="text-2xl font-semibold">
          <LocaleWrapper item="folktales.overviewTitle" fallback="Folktales" />
        </h1>
        <p className="text-sm text-gray-500">
          <LocaleWrapper
            item="folktales.manageFolktales"
            fallback="Manage folktales, illustrations, characters and glossary terms."
          />
        </p>
      </div>

      <PermissionGate permission={FOLKTALE_PERMISSIONS.create}>
        <Link href={FOLKTALES_ADD_PATH} className="primary-btn flex items-center gap-2">
          <Plus size={18} />
          <LocaleWrapper item="folktales.addFolktale" fallback="Add Folktale" />
        </Link>
      </PermissionGate>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
      {CARDS.map((card) => (
        <div
          key={card.key}
          className="w-full gap-5 rounded-2xl p-5 bg-secondary-bg flex flex-col justify-between shadow"
        >
          <span className="text-gray-txt-50">
            <LocaleWrapper item={card.key} fallback={card.fallback} />
          </span>
          <span className="text-2xl font-bold text-white">{card.value(stats)}</span>
          <span className="text-xs text-gray-txt-50">
            <LocaleWrapper item={card.captionKey} fallback={card.captionFallback} />
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default FolktalesStatsCards;

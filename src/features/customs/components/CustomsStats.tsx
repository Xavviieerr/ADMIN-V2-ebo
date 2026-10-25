import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { LocaleWrapper, PermissionGate } from "@/features/shared";
import type { CustomsStats } from "../model/types";
import { CUSTOMS_ADD_PATH, CUSTOM_PERMISSIONS } from "../model/constants";

const CARDS = [
  {
    key: "customs.stats.total",
    fallback: "Total",
    value: (stats: CustomsStats | null) => (stats?.total ?? 0).toLocaleString(),
    captionKey: "customs.stats.totalCaption",
    captionFallback: "All customs and traditions indexed on the platform",
  },
  {
    key: "common.approved",
    fallback: "Approved",
    value: (stats: CustomsStats | null) => (stats?.approved ?? 0).toLocaleString(),
    captionKey: "customs.stats.approvedCaption",
    captionFallback: "Total number of approved customs",
  },
  {
    key: "common.dictionary.pending",
    fallback: "Pending",
    value: (stats: CustomsStats | null) => (stats?.pending ?? 0).toLocaleString(),
    captionKey: "customs.stats.pendingCaption",
    captionFallback: "Total number of pending customs",
  },
  {
    key: "common.dictionary.rejected",
    fallback: "Rejected",
    value: (stats: CustomsStats | null) => (stats?.rejected ?? 0).toLocaleString(),
    captionKey: "customs.stats.rejectedCaption",
    captionFallback: "Total number of rejected customs",
  },
] as const;

const CustomsStatsCards = ({ stats }: { stats: CustomsStats | null }) => (
  <div className="flex flex-col gap-4 w-full">
    <div className="flex items-center justify-between max-sm:flex-col max-sm:items-start gap-4 w-full">
      <div className="flex flex-col gap-2 text-base">
        <h1 className="text-2xl font-semibold">
          <LocaleWrapper item="customs.overviewTitle" fallback="Customs & Traditions" />
        </h1>
        <p className="text-sm text-gray-500">
          <LocaleWrapper
            item="customs.manageCustoms"
            fallback="Manage customs and traditions on the platform."
          />
        </p>
      </div>

      <PermissionGate permission={CUSTOM_PERMISSIONS.create}>
        <Link href={CUSTOMS_ADD_PATH} className="primary-btn flex items-center gap-2">
          <Plus size={18} />
          <LocaleWrapper item="customs.addCustom" fallback="Add Custom" />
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

export default CustomsStatsCards;

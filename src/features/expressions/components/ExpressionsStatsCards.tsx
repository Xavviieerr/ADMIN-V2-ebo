import React from "react";
import { LocaleWrapper } from "@/features/shared";
import type { ExpressionStats } from "../model/types";

function statusCount(
  stats: ExpressionStats | null,
  status: "approved" | "pending" | "draft",
): number {
  const count = Number(stats?.byStatus?.[status] ?? 0);
  return Number.isFinite(count) ? count : 0;
}

const ExpressionsStatsCards = ({
  stats,
}: {
  stats: ExpressionStats | null;
}) => {
  const approved = statusCount(stats, "approved");
  const pending = statusCount(stats, "pending");
  const draft = statusCount(stats, "draft");
  const total = approved + pending + draft;

  const cards = [
    {
      key: "total",
      labelKey: "expressions.stats.total",
      labelFallback: "Total expressions",
      value: total,
      captionKey: "expressions.stats.totalCaption",
      captionFallback: "Approved, pending, and draft expressions combined",
    },
    {
      key: "approved",
      labelKey: "expressions.statuses.approved",
      labelFallback: "Approved",
      value: approved,
      captionKey: "expressions.stats.approvedCaption",
      captionFallback: "Expressions approved and visible in Guonopedia",
    },
    {
      key: "pending",
      labelKey: "expressions.statuses.pending",
      labelFallback: "Pending",
      value: pending,
      captionKey: "expressions.stats.pendingCaption",
      captionFallback: "Expressions awaiting review",
    },
    {
      key: "draft",
      labelKey: "expressions.statuses.draft",
      labelFallback: "Draft",
      value: draft,
      captionKey: "expressions.stats.draftCaption",
      captionFallback: "Expressions saved as drafts",
    },
  ] as const;

  return (
    <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.key}
          className="flex w-full flex-col justify-between gap-5 rounded-2xl bg-secondary-bg p-5 shadow"
        >
          <span className="text-gray-txt-50">
            <LocaleWrapper item={card.labelKey} fallback={card.labelFallback} />
          </span>
          <span className="text-2xl font-bold text-white">
            {card.value.toLocaleString()}
          </span>
          <span className="text-xs text-gray-txt-50">
            <LocaleWrapper item={card.captionKey} fallback={card.captionFallback} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default ExpressionsStatsCards;

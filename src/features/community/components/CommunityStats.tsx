"use client";

import React from "react";
import { CheckCircle2, Flag, TrendingUp } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CommunityFlagStats } from "../model/types";
import { interpolate } from "../model/format";
import { reasonLabelFallback, reasonLabelKey } from "../model/labels";

const CommunityStats = ({ stats }: { stats: CommunityFlagStats | null }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const topIssue = stats?.topIssues?.[0];
  const topIssueLabel = topIssue
    ? t(reasonLabelKey(topIssue.reason), reasonLabelFallback(topIssue.reason))
    : "—";
  const topIssueCaption = stats
    ? topIssue
      ? interpolate(
          t("community.stats.issueSummary", "{count} reports ({percentage}%)"),
          {
            count: topIssue.count.toLocaleString(),
            percentage: Math.round(topIssue.percentage),
          },
        )
      : t("community.stats.noIssues", "No issues reported yet")
    : t("community.stats.unavailable", "Stats unavailable");

  const rows = [
    {
      key: "pending",
      label: t("community.stats.pendingReviews", "Pending reviews"),
      value: stats ? stats.pendingReviews.toLocaleString() : "—",
      caption: stats
        ? t(
            "community.stats.pendingReviewsCaption",
            "Reports awaiting a decision",
          )
        : t("community.stats.unavailable", "Stats unavailable"),
      icon: <Flag className="h-4 w-4" />,
      tone: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    },
    {
      key: "processed",
      label: t("community.stats.processedToday", "Processed today"),
      value: stats ? stats.processedToday.toLocaleString() : "—",
      caption: stats
        ? t(
            "community.stats.processedTodayCaption",
            "Flags reviewed today",
          )
        : t("community.stats.unavailable", "Stats unavailable"),
      icon: <CheckCircle2 className="h-4 w-4" />,
      tone: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    },
    {
      key: "top-issue",
      label: t("community.stats.topIssue", "Top issue"),
      value: topIssueLabel,
      caption: topIssueCaption,
      icon: <TrendingUp className="h-4 w-4" />,
      tone: "border-sky-400/20 bg-sky-400/10 text-sky-300",
    },
  ];

  return (
    <section className="shrink-0 rounded-2xl border border-white/5 bg-[#1E1E1E] p-5 shadow xl:flex xl:h-[30%] xl:min-h-[210px] xl:flex-col xl:overflow-hidden xl:p-4">
      <header className="shrink-0 border-b border-white/5 pb-4 xl:pb-3">
        <h2 className="text-lg font-semibold text-white xl:text-base">
          {t("community.stats.title", "Community stats")}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-gray-500 xl:hidden">
          {t(
            "community.stats.description",
            "Moderation overview for the community.",
          )}
        </p>
      </header>

      <div className="mt-4 space-y-3 xl:mt-2 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:justify-center xl:space-y-0 xl:divide-y xl:divide-white/5">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-black/10 p-3 xl:rounded-none xl:border-0 xl:bg-transparent xl:px-0 xl:py-2"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border xl:h-7 xl:w-7 ${row.tone}`}
              >
                {row.icon}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] uppercase tracking-[0.08em] text-gray-500 xl:text-[10px]">
                  {row.label}
                </p>
                <p
                  className="truncate text-[11px] text-gray-500 xl:text-[10px]"
                  title={row.caption}
                >
                  {row.caption}
                </p>
              </div>
            </div>

            <p
              className={`shrink-0 text-right font-semibold text-white ${
                row.key === "top-issue" ? "text-base xl:text-sm" : "text-xl xl:text-lg"
              }`}
              title={row.caption}
            >
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CommunityStats;

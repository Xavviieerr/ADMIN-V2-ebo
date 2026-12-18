"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  EXPRESSION_KINDS,
  EXPRESSION_STATUSES,
  KIND_LABEL_KEYS,
  STATUS_LABEL_KEYS,
} from "../model/constants";
import type { ExpressionStats } from "../model/types";

type StatsCard = {
  key: string;
  label: string;
  value: number;
  caption: string;
};

function humanize(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const ExpressionsStatsCards = ({
  stats,
  page,
  error,
}: {
  stats: ExpressionStats | null;
  page: "expressions" | "themes";
  error?: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!stats) {
    return error ? (
      <p
        role="alert"
        className="mt-8 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
      >
        {error}
      </p>
    ) : null;
  }

  const cards: StatsCard[] =
    page === "themes"
      ? stats.topThemes.map((theme) => ({
          key: theme.slug,
          label: theme.name || humanize(theme.slug),
          value: theme.count,
          caption: t(
            "expressions.stats.themeExpressionsCaption",
            "Expressions in this theme",
          ),
        }))
      : [
          ...EXPRESSION_STATUSES.filter((status) =>
            Object.prototype.hasOwnProperty.call(stats.byStatus, status),
          ).map((status) => ({
            key: `status-${status}`,
            label: t(
              STATUS_LABEL_KEYS[status],
              humanize(status),
            ),
            value: stats.byStatus[status],
            caption: t(
              "expressions.stats.statusCaption",
              "Expressions with this status",
            ),
          })),
          ...EXPRESSION_KINDS.filter((kind) =>
            Object.prototype.hasOwnProperty.call(stats.liveByKind, kind),
          ).map((kind) => ({
            key: `kind-${kind}`,
            label: t(KIND_LABEL_KEYS[kind], humanize(kind)),
            value: stats.liveByKind[kind],
            caption: t(
              "expressions.stats.liveByKindCaption",
              "Live expressions",
            ),
          })),
          {
            key: "total-views",
            label: t("expressions.stats.totalViews", "Total views"),
            value: stats.totalViews,
            caption: t(
              "expressions.stats.totalViewsCaption",
              "Views across expressions",
            ),
          },
          {
            key: "total-plays",
            label: t("expressions.stats.totalPlays", "Total plays"),
            value: stats.totalPlays,
            caption: t(
              "expressions.stats.totalPlaysCaption",
              "Plays across expressions",
            ),
          },
          {
            key: "live-with-audio",
            label: t("expressions.stats.liveWithAudio", "Live with audio"),
            value: stats.liveWithAudio,
            caption: t(
              "expressions.stats.liveWithAudioCaption",
              "Approved expressions with audio",
            ),
          },
        ];

  return (
    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.key}
          className="flex w-full flex-col justify-between gap-5 rounded-2xl bg-secondary-bg p-5 shadow"
        >
          <span className="text-gray-txt-50">{card.label}</span>
          <span className="text-2xl font-bold text-white">
            {card.value.toLocaleString()}
          </span>
          <span className="hidden text-xs text-gray-txt-50 md:block">
            {card.caption}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ExpressionsStatsCards;

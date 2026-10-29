"use client";

import { Search } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { TrendingWord } from "../types";
import { CardEmptyState, DashboardCard } from "./dashboard-card";

const SearchInsights = ({ data }: { data: TrendingWord[] | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const words = [...(data ?? [])].sort(
    (a, b) => (Number(b.directQueryCount) || 0) - (Number(a.directQueryCount) || 0),
  );
  const totalLookups = words.reduce(
    (sum, word) => sum + (Number(word.directQueryCount) || 0),
    0,
  );
  const topWord = words[0];

  const rows = [
    {
      label: t("home.totalLookups", "Total lookups"),
      value: totalLookups.toLocaleString(),
    },
    {
      label: t("home.topLookup", "Top lookup"),
      value: topWord
        ? topWord.ota?.trim() || "—"
        : t("home.noData", "No data yet."),
    },
    {
      label: t("home.trackedWords", "Tracked words"),
      value: words.length.toLocaleString(),
    },
    {
      label: t("home.noResultSearches", "Searches with no results"),
      value: t("home.notTrackedYet", "Not tracked yet"),
      muted: true,
    },
  ];

  return (
    <DashboardCard title={t("home.searchInsights", "Search insights")}>
      {words.length > 0 ? (
        <>
          <dl className="divide-y divide-gray-txt-50/10">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <dt className="min-w-0 break-words text-sm text-gray-txt-50">
                  {row.label}
                </dt>
                <dd
                  className={`min-w-0 truncate text-right text-sm font-semibold tabular-nums ${
                    row.muted ? "text-gray-txt-50/60" : "text-white"
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto pt-4 text-xs leading-relaxed text-gray-txt-50/70">
            {t("home.basedOnTrending", "Based on trending dictionary words.")}
          </p>
        </>
      ) : (
        <CardEmptyState
          message={t(
            "home.noSearchInsights",
            "Search insights will appear once lookup data is available.",
          )}
          icon={<Search size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default SearchInsights;

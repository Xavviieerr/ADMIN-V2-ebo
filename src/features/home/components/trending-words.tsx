"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { TrendingWord } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

const TrendingWords = ({ data }: { data: TrendingWord[] | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const words = [...(data ?? [])].sort(
    (a, b) => (Number(b.directQueryCount) || 0) - (Number(a.directQueryCount) || 0),
  );
  const maxCount = Math.max(
    ...words.map((word) => Number(word.directQueryCount) || 0),
    1,
  );

  return (
    <DashboardCard
      title={t("home.trendingWords", "Trending words")}
      action={
        <PermissionGate permission="view_word">
          <Link href="/guonopedia/dictionary" className={cardLinkClass}>
            {t("home.viewAll", "View All")}
          </Link>
        </PermissionGate>
      }
    >
      {words.length > 0 ? (
        <ul className="space-y-4">
          {words.slice(0, 5).map((word, index) => (
            <li key={word.id} className="min-w-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-5 shrink-0 text-xs font-semibold tabular-nums text-gray-txt-50/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate text-sm font-medium capitalize text-white">
                    {word.ota?.trim() || "—"}
                  </span>
                </div>
                <span className="shrink-0 text-xs tabular-nums text-gray-txt-50">
                  {(Number(word.directQueryCount) || 0).toLocaleString()}{" "}
                  {t("home.lookups", "lookups")}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                <div
                  className="h-full rounded-full bg-foreground/70"
                  style={{
                    width: `${Math.max(
                      6,
                      ((Number(word.directQueryCount) || 0) / maxCount) * 100,
                    )}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <CardEmptyState
          message={t("home.noTrendingWords", "No trending words yet.")}
          icon={<TrendingUp size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default TrendingWords;

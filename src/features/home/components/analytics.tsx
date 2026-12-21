"use client";

import { useState } from "react";
import Link from "next/link";
import type {
  ClassApplicationStats,
  ContentHealth,
  HomeStatsSummary,
  SupportTicketStats,
} from "../types";
import { getStatCards } from "../config/analytics";
import { getHealthRows } from "../utils/dashboard";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { usePermissions } from "@/hooks/usePermissions";

const cardClassName =
  "group flex min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-transparent bg-secondary-bg p-5 transition-colors hover:border-gray-txt-50/30";

const HomeAnalytics = ({
  stats,
  contentHealth,
  classApplication,
  supportTicket,
}: {
  stats: HomeStatsSummary | undefined;
  contentHealth: ContentHealth | undefined;
  classApplication?: ClassApplicationStats;
  supportTicket?: SupportTicketStats;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const [hidden, setHidden] = useState(false);
  const pendingReview = getHealthRows(contentHealth).reduce(
    (total, row) =>
      !row.permission || hasPermission(row.permission)
        ? total + row.section.pending
        : total,
    0,
  );
  const statCards = getStatCards(
    stats,
    t,
    pendingReview,
    classApplication,
    supportTicket,
  );

  return (
    <section className="flex w-full min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between md:hidden">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-gray-txt-50/70">
          {t("home.keyMetrics", "Key metrics")}
        </span>
        <button
          type="button"
          className="secondary-btn cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs"
          onClick={() => setHidden((prev) => !prev)}
          aria-expanded={!hidden}
        >
          {hidden ? t("common.view", "View") : t("common.hide", "Hide")}{" "}
          {t("common.statistics", "statistics")}
        </button>
      </div>

      {!hidden && (
        <div className="grid min-w-0 grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {statCards.map((stat) => {
            const canFollow =
              !!stat.href && (!stat.permission || hasPermission(stat.permission));

            const content = (
              <>
                <span className="min-w-0 break-words text-sm text-gray-txt-50">
                  {stat.label}
                </span>
                <span className="min-w-0 break-words text-2xl font-bold tabular-nums text-white md:text-3xl">
                  {stat.value}
                </span>
                <span className="min-w-0 break-words text-xs leading-relaxed text-gray-txt-50/80">
                  {stat.caption}
                </span>
              </>
            );

            return canFollow ? (
              <Link key={stat.key} href={stat.href!} className={cardClassName}>
                {content}
              </Link>
            ) : (
              <div key={stat.key} className={cardClassName}>
                {content}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default HomeAnalytics;

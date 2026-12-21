"use client";

import Link from "next/link";
import { LifeBuoy } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { SupportTicketStats } from "../../types";
import { buildSupportTicketBreakdown } from "../../utils/breakdowns";
import { cardLinkClass } from "../dashboard-card";
import { BreakdownCard } from "./breakdown-card";
import { BreakdownMetricList } from "./breakdown-metric-list";

const METRIC_LABELS: Record<string, { key: string; fallback: string }> = {
  open: { key: "supportTickets.open", fallback: "Open" },
  inProgress: {
    key: "supportTickets.inProgress",
    fallback: "In Progress",
  },
  resolved: { key: "supportTickets.resolved", fallback: "Resolved" },
  closed: { key: "supportTickets.closed", fallback: "Closed" },
};

export default function SupportTicketsCard({
  data,
}: {
  data?: SupportTicketStats;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const breakdown = buildSupportTicketBreakdown(data);

  const rows =
    breakdown?.metrics.map((metric) => {
      const label = METRIC_LABELS[metric.key];
      return {
        key: metric.key,
        label: label ? t(label.key, label.fallback) : metric.key,
        value: metric.value,
        tone: metric.tone,
      };
    }) ?? [];

  return (
    <BreakdownCard
      title={t("home.supportTicketsTitle", "Support tickets")}
      action={
        <Link href="/support" className={cardLinkClass}>
          {t("home.viewTickets", "View tickets")}
        </Link>
      }
      breakdown={breakdown ? { total: breakdown.total } : null}
      totalCaption={t("home.supportTicketsTotalCaption", "total tickets")}
      emptyMessage={t(
        "home.noSupportTicketData",
        "Support ticket data is not available yet.",
      )}
      emptyIcon={<LifeBuoy size={28} />}
    >
      <BreakdownMetricList rows={rows} total={breakdown?.total ?? 0} />
    </BreakdownCard>
  );
}

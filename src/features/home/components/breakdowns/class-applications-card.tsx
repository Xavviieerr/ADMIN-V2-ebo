"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import type { ClassApplicationStats } from "../../types";
import { buildClassApplicationBreakdown } from "../../utils/breakdowns";
import { cardLinkClass } from "../dashboard-card";
import { BreakdownCard } from "./breakdown-card";
import { BreakdownMetricList } from "./breakdown-metric-list";

const METRIC_LABELS: Record<string, { key: string; fallback: string }> = {
  applied: { key: "classes.statuses.applied", fallback: "Applied" },
  contacted: { key: "classes.statuses.contacted", fallback: "Contacted" },
  placementTestDone: {
    key: "classes.statuses.placementTestDone",
    fallback: "Placement test done",
  },
  matched: { key: "classes.statuses.matched", fallback: "Matched" },
  trailDone: { key: "classes.statuses.trialDone", fallback: "Trial done" },
  enrolled: { key: "classes.statuses.enrolled", fallback: "Enrolled" },
  cancelled: { key: "classes.statuses.cancelled", fallback: "Cancelled" },
  declined: { key: "classes.statuses.declined", fallback: "Declined" },
};

export default function ClassApplicationsCard({
  data,
}: {
  data?: ClassApplicationStats;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const breakdown = buildClassApplicationBreakdown(data);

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
      title={t("home.classApplicationsTitle", "Class applications")}
      action={
        hasPermission("view_class") ? (
          <Link href="/classes" className={cardLinkClass}>
            {t("home.viewApplications", "View applications")}
          </Link>
        ) : undefined
      }
      breakdown={breakdown ? { total: breakdown.total } : null}
      totalCaption={t(
        "home.classApplicationsTotalCaption",
        "total class applications",
      )}
      emptyMessage={t(
        "home.noClassApplicationData",
        "Class application data is not available yet.",
      )}
      emptyIcon={<GraduationCap size={28} />}
    >
      <BreakdownMetricList
        rows={rows}
        total={breakdown?.total ?? 0}
        className="grid grid-cols-1 gap-x-5 gap-y-3 xl:grid-cols-2"
      />
    </BreakdownCard>
  );
}

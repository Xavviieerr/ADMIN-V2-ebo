"use client";

import Link from "next/link";
import { MonitorSmartphone } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import type { PlatformRegistration } from "../../types";
import { BREAKDOWN_CHART_COLORS } from "../../constants";
import { buildPlatformBreakdown } from "../../utils/breakdowns";
import { cardLinkClass } from "../dashboard-card";
import { BreakdownCard } from "./breakdown-card";
import { BreakdownPieChart } from "./breakdown-pie-chart";

function platformLabel(
  platform: string | null,
  t: (key: string, defaultValue?: string) => string,
): string {
  if (!platform) return t("home.unspecified", "Unspecified");

  const normalized = platform.toLowerCase();
  if (normalized === "web") return t("home.web", "Web");
  if (normalized === "mobile") return t("home.mobile", "Mobile");

  return platform.charAt(0).toUpperCase() + platform.slice(1);
}

export default function PlatformRegistrationsCard({
  data,
}: {
  data?: PlatformRegistration[];
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const breakdown = buildPlatformBreakdown(data);

  const slices =
    breakdown?.metrics.map((metric, index) => ({
      key: `${metric.key}-${index}`,
      label: platformLabel(metric.platform, t),
      value: metric.value,
      color:
        BREAKDOWN_CHART_COLORS[index % BREAKDOWN_CHART_COLORS.length],
    })) ?? [];

  return (
    <BreakdownCard
      title={t("home.registrationByPlatform", "Registration by platform")}
      action={
        hasPermission("view_user") ? (
          <Link href="/users" className={cardLinkClass}>
            {t("home.viewUsers", "View users")}
          </Link>
        ) : undefined
      }
      breakdown={breakdown ? { total: breakdown.total } : null}
      totalCaption={t(
        "home.registrationByPlatformTotalCaption",
        "registered users",
      )}
      emptyMessage={t(
        "home.noRegistrationByPlatformData",
        "Platform registration data is not available yet.",
      )}
      emptyIcon={<MonitorSmartphone size={28} />}
    >
      <BreakdownPieChart
        slices={slices}
        total={breakdown?.total ?? 0}
        emptyLabel={t(
          "home.noPlatformRegistrations",
          "No platform registrations yet.",
        )}
      />
    </BreakdownCard>
  );
}

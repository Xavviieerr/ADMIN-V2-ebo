"use client";

import { Activity } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { CardEmptyState, DashboardCard } from "./dashboard-card";

const ActivityLog = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <DashboardCard title={t("home.activityLog", "Activity log")}>
      <p className="-mt-1 mb-4 text-xs leading-relaxed text-gray-txt-50/80">
        {t(
          "home.activityLogDesc",
          "Recent admin and moderation activity across the platform.",
        )}
      </p>
      <CardEmptyState
        message={t(
          "home.activityLogEmpty",
          "Activity log will appear once activity data is available.",
        )}
        icon={<Activity size={28} />}
      />
    </DashboardCard>
  );
};

export default ActivityLog;

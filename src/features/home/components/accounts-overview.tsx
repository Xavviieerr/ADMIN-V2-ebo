"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { useGetAdminUsersQuery } from "@/slice/requestSlice";
import type { UserStats } from "@/features/users/types";
import { STATUS_CHART_COLORS } from "../constants";
import { deriveAccountStatusCounts } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";
import { BreakdownPieChart } from "./breakdowns/breakdown-pie-chart";

const AccountsOverview = ({ stats }: { stats: UserStats | null }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { data: usersData, isLoading: isLoadingUsers } = useGetAdminUsersQuery({
    page: 1,
    limit: 200,
  });
  const users = usersData?.data?.items ?? [];
  const counts = users.length > 0 ? deriveAccountStatusCounts(users) : null;
  const statusTotal = counts
    ? counts.pending + counts.active + counts.rejected
    : 0;
  const statusRows = counts
    ? [
        {
          key: "pending",
          label: t("common.pending", "Pending"),
          value: counts.pending,
          color: STATUS_CHART_COLORS.pending,
        },
        {
          key: "active",
          label: t("common.active", "Active"),
          value: counts.active,
          color: STATUS_CHART_COLORS.active,
        },
        {
          key: "rejected",
          label: t("common.rejected", "Rejected"),
          value: counts.rejected,
          color: STATUS_CHART_COLORS.rejected,
        },
      ]
    : [];
  const hasData = !!stats || !!counts;
  const emptyLabel = t(
    "home.noAccountData",
    "Account breakdown data is not available yet.",
  );

  return (
    <DashboardCard
      title={t("home.accountsByStatus", "Accounts by status")}
      action={
        <PermissionGate permission="view_user">
          <Link href="/users" className={cardLinkClass}>
            {t("home.viewUsers", "View users")}
          </Link>
        </PermissionGate>
      }
    >
      {hasData ? (
        isLoadingUsers && !counts ? (
          <p className="text-xs text-gray-txt-50/70">
            {t("common.loading", "Loading...")}
          </p>
        ) : statusRows.length > 0 ? (
          <BreakdownPieChart
            slices={statusRows}
            total={statusTotal}
            totalCaption={t("home.accountsByStatusTotalCaption", "accounts")}
            emptyLabel={emptyLabel}
          />
        ) : (
          <p className="text-xs text-gray-txt-50/70">{emptyLabel}</p>
        )
      ) : (
        <CardEmptyState message={emptyLabel} icon={<Users size={28} />} />
      )}
    </DashboardCard>
  );
};

export default AccountsOverview;

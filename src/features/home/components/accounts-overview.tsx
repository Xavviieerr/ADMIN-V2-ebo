"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { useGetAdminUsersQuery } from "@/slice/requestSlice";
import type { UserStats } from "@/features/users/types";
import { STATUS_BAR_COLORS, STATUS_TEXT_COLORS } from "../constants";
import { deriveAccountStatusCounts } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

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
          bar: STATUS_BAR_COLORS.pending,
          text: STATUS_TEXT_COLORS.pending,
        },
        {
          key: "active",
          label: t("common.active", "Active"),
          value: counts.active,
          bar: STATUS_BAR_COLORS.active,
          text: STATUS_TEXT_COLORS.active,
        },
        {
          key: "rejected",
          label: t("common.rejected", "Rejected"),
          value: counts.rejected,
          bar: STATUS_BAR_COLORS.rejected,
          text: STATUS_TEXT_COLORS.rejected,
        },
      ]
    : [];
  const hasData = !!stats || !!counts;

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
          <ul className="space-y-3">
            {statusRows.map((row) => {
              const width = statusTotal
                ? Math.max(
                    row.value > 0 ? 4 : 0,
                    (row.value / statusTotal) * 100,
                  )
                : 0;

              return (
                <li key={row.key} className="min-w-0">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="truncate text-gray-txt-50">
                      {row.label}
                    </span>
                    <span className={`shrink-0 tabular-nums ${row.text}`}>
                      {row.value.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                    <div
                      className={`h-full rounded-full ${row.bar}`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-gray-txt-50/70">
            {t(
              "home.noAccountData",
              "Account breakdown data is not available yet.",
            )}
          </p>
        )
      ) : (
        <CardEmptyState
          message={t(
            "home.noAccountData",
            "Account breakdown data is not available yet.",
          )}
          icon={<Users size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default AccountsOverview;

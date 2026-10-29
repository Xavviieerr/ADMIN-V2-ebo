"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { useGetAdminUsersQuery } from "@/slice/requestSlice";
import type { UserStats } from "@/features/users/types";
import type { PlatformRegistration } from "../types";
import { STATUS_BAR_COLORS, STATUS_TEXT_COLORS } from "../constants";
import { deriveAccountStatusCounts, getPlatformRows } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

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

const platformBarColor = "bg-foreground/70";
const platformTextColor = "text-foreground";

const AccountsOverview = ({
  stats,
  registration,
}: {
  stats: UserStats | null;
  registration: PlatformRegistration[] | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const platformRows = getPlatformRows(registration);
  const platformTotal = platformRows.reduce((sum, row) => sum + row.total, 0);
  const { data: usersData, isLoading: isLoadingUsers } = useGetAdminUsersQuery({
    page: 1,
    limit: 200,
  });
  const users = usersData?.data?.items ?? [];
  const counts =
    users.length > 0 ? deriveAccountStatusCounts(users) : null;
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
  const hasData = !!stats || platformRows.length > 0 || !!counts;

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
        <>
          {isLoadingUsers && !counts ? (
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
                      <span
                        className={`shrink-0 tabular-nums ${row.text}`}
                      >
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
          )}

          {platformRows.length > 0 ? (
            <div className="mt-5 border-t border-gray-txt-50/10 pt-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                {t("home.registrationByPlatform", "Registration by platform")}
              </p>

              <ul className="mt-3 space-y-3">
                {platformRows.map((row) => {
                  const width = platformTotal
                    ? Math.max(4, (row.total / platformTotal) * 100)
                    : 0;

                  return (
                    <li key={row.key} className="min-w-0">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate text-gray-txt-50">
                          {platformLabel(row.platform, t)}
                        </span>
                        <span
                          className={`shrink-0 tabular-nums ${platformTextColor}`}
                        >
                          {row.total.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                        <div
                          className={`h-full rounded-full ${platformBarColor}`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </>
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

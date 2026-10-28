"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { UserStats } from "@/features/users/types";
import type { PlatformRegistration } from "../types";
import { getPlatformRows } from "../utils/dashboard";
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

const barColors = [
  "bg-foreground",
  "bg-[#39BCCB]",
  "bg-gray-txt-50/50",
  "bg-amber-400",
];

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
  const hasStats = !!stats;

  const accountTiles = stats
    ? [
        {
          label: t("home.totalUsersStat", "Total users"),
          value: stats.totalUsers ?? 0,
        },
        {
          label: t("common.active", "Active"),
          value: stats.activeUsers ?? 0,
        },
        {
          label: t("common.suspended", "Suspended"),
          value: stats.suspendedUsers ?? 0,
        },
        {
          label: t("common.admin", "Admin"),
          value: stats.adminUsers ?? 0,
        },
      ]
    : [];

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
      {hasStats || platformRows.length > 0 ? (
        <>
          {hasStats ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                {accountTiles.map((tile) => (
                  <div
                    key={tile.label}
                    className="min-w-0 rounded-xl border border-gray-txt-50/15 p-3"
                  >
                    <p className="truncate text-[11px] text-gray-txt-50/70">
                      {tile.label}
                    </p>
                    <p className="mt-1 text-lg font-semibold tabular-nums text-white">
                      {tile.value.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-gray-txt-50/15 p-3">
                <span className="text-xs text-gray-txt-50">
                  {t("common.contributors", "Contributors")}
                </span>
                <span className="text-sm font-semibold tabular-nums text-white">
                  {(stats.contributors ?? 0).toLocaleString()}
                </span>
              </div>
            </>
          ) : null}

          {platformRows.length > 0 ? (
            <div className="mt-5 border-t border-gray-txt-50/10 pt-4">
              <p className="text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                {t("home.registrationByPlatform", "Registration by platform")}
              </p>

              <ul className="mt-3 space-y-3">
                {platformRows.map((row, index) => {
                  const width = platformTotal
                    ? Math.max(4, (row.total / platformTotal) * 100)
                    : 0;

                  return (
                    <li key={row.key} className="min-w-0">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate text-gray-txt-50">
                          {platformLabel(row.platform, t)}
                        </span>
                        <span className="shrink-0 tabular-nums text-white">
                          {row.total.toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                        <div
                          className={`h-full rounded-full ${
                            barColors[index % barColors.length]
                          }`}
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

"use client";

import Link from "next/link";
import { UsersRound } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { usePermissions } from "@/hooks/usePermissions";
import { getContributorScopeLabel } from "@/features/users/constants";
import type { ContributorScope } from "@/features/users/types";
import type {
  ContentHealth,
  ContributorBreakdownEntry,
  HomeStatsSummary,
} from "../types";
import { getHealthRows } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

const STATUS_COLORS: Record<string, string> = {
  approved: "bg-green-500/15 text-green-300",
  pending: "bg-amber-500/15 text-amber-300",
  rejected: "bg-red-500/15 text-red-300",
  suspended: "bg-yellow-500/15 text-yellow-300",
};

type ScopeGroup = {
  scope: ContributorScope | null;
  total: number;
  statuses: { status: string; count: number }[];
};

function groupByScope(breakdown: ContributorBreakdownEntry[]): ScopeGroup[] {
  const groups = new Map<string, ScopeGroup>();

  breakdown.forEach((entry) => {
    const key = entry.scope ?? "general";
    const current = groups.get(key) ?? {
      scope: entry.scope ?? null,
      total: 0,
      statuses: [],
    };
    const count = Number(entry.count) || 0;

    current.total += count;
    const status = current.statuses.find((item) => item.status === entry.status);
    if (status) {
      status.count += count;
    } else {
      current.statuses.push({ status: entry.status, count });
    }

    groups.set(key, current);
  });

  return Array.from(groups.values()).sort((a, b) => b.total - a.total);
}

const Contributors = ({
  stats,
  contentHealth,
}: {
  stats: HomeStatsSummary | undefined;
  contentHealth: ContentHealth | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, isSuperAdmin } = usePermissions();

  const summary = stats?.contributors;
  const total = summary?.total ?? 0;
  const groups = groupByScope(summary?.breakdown ?? []);

  const emptySections = getHealthRows(contentHealth).filter(
    (row) =>
      (!row.permission || isSuperAdmin || hasPermission(row.permission)) &&
      row.section.count === 0,
  );

  return (
    <DashboardCard
      title={t("common.contributors", "Contributors")}
      className="md:p-5"
      bodyClassName="gap-1"
    >
      {stats ? (
        <>
          <div className="flex items-end justify-between gap-3">
            <p className="text-3xl font-semibold tabular-nums text-white">
              {total.toLocaleString()}
            </p>
            <p className="pb-1 text-[11px] text-gray-txt-50/70">
              {t("home.contributorsInTotal", "Applications in total")}
            </p>
          </div>

          {groups.length > 0 ? (
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
              {groups.map((group) => (
                <div
                  key={group.scope ?? "general"}
                  className="rounded-xl border border-white/5 bg-foreground/5 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-medium text-white">
                      {getContributorScopeLabel(group.scope, t)}
                    </p>
                    <span className="shrink-0 text-xs tabular-nums text-gray-txt-50/70">
                      {group.total.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.statuses
                      .filter((item) => item.count > 0)
                      .map((item) => (
                        <span
                          key={item.status}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${
                            STATUS_COLORS[item.status] ??
                            "bg-white/10 text-gray-txt-50"
                          }`}
                        >
                          {item.status}
                          <span className="tabular-nums">{item.count}</span>
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-gray-txt-50/70">
              {t("home.noContributorData", "Contributor data is not available yet.")}
            </p>
          )}

          <PermissionGate permission="view_user">
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/users/contributors?status=pending"
                className={`${compactActionClass} w-full justify-center`}
              >
                <UsersRound size={14} />
                {t("home.reviewApplications", "Review applications")}
              </Link>
              <Link
                href="/users/contributors"
                className={`${compactActionClass} w-full justify-center`}
              >
                {t("common.viewAllContributors", "View all contributors")}
              </Link>
            </div>
          </PermissionGate>

          {emptySections.length > 0 ? (
            <div className="mt-4 border-t border-gray-txt-50/10 pt-3">
              <p className="text-xs font-medium text-white">
                {t("home.needsContent", "Needs content")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-txt-50/80">
                {emptySections
                  .map((row) => t(row.labelKey, row.fallback))
                  .join(", ")}{" "}
                {t("home.haveNoEntriesYet", "have no entries yet.")}
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <CardEmptyState
          message={t(
            "home.noContributorData",
            "Contributor data is not available yet.",
          )}
          icon={<UsersRound size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default Contributors;

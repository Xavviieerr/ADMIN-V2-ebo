"use client";

import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { getContributorScopeLabel } from "@/features/users/constants";
import type { HomeStatsSummary } from "../types";
import { summarizeContributorApplications } from "../utils/contributors";
import { STATUS_BAR_COLORS, STATUS_TEXT_COLORS } from "../constants";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

const STATUS_BAR_CLASSES: Record<string, string> = {
  approved: STATUS_BAR_COLORS.approved,
  pending: STATUS_BAR_COLORS.pending,
  rejected: STATUS_BAR_COLORS.rejected,
  suspended: STATUS_BAR_COLORS.rejected,
};

const STATUS_TEXT_CLASSES: Record<string, string> = {
  approved: STATUS_TEXT_COLORS.approved,
  pending: STATUS_TEXT_COLORS.pending,
  rejected: STATUS_TEXT_COLORS.rejected,
  suspended: STATUS_TEXT_COLORS.rejected,
};

const SUMMARY_TILES = [
  {
    key: "pending",
    labelKey: "common.pending",
    fallback: "Pending",
    textClass: STATUS_TEXT_COLORS.pending,
    barClass: STATUS_BAR_COLORS.pending,
  },
  {
    key: "approved",
    labelKey: "common.approved",
    fallback: "Approved",
    textClass: STATUS_TEXT_COLORS.approved,
    barClass: STATUS_BAR_COLORS.approved,
  },
  {
    key: "rejected",
    labelKey: "common.rejected",
    fallback: "Rejected",
    textClass: STATUS_TEXT_COLORS.rejected,
    barClass: STATUS_BAR_COLORS.rejected,
  },
  {
    key: "suspended",
    labelKey: "common.suspended",
    fallback: "Suspended",
    textClass: STATUS_TEXT_COLORS.rejected,
    barClass: STATUS_BAR_COLORS.rejected,
  },
] as const;

function statusLabel(
  t: (key: string, fallback?: string) => string,
  status: string,
) {
  const fallback = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Unknown";
  return t(`common.${status}`, fallback);
}

const Contributors = ({ stats }: { stats: HomeStatsSummary | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const summary = stats?.contributors;
  const overview = summarizeContributorApplications(summary);
  const scopedGroups = overview.groups.filter((group) => Boolean(group.scope));
  const maxGroupTotal = Math.max(
    ...scopedGroups.map((group) => group.total),
    1,
  );

  return (
    <DashboardCard
      title={
        <span className="flex min-w-0 flex-col gap-1">
          <span>{t("home.contributorApplications", "Contributor applications")}</span>
          <span className="text-xs font-normal text-gray-txt-50/70">
            {t(
              "home.contributorsCardDesc",
              "Contributor applications and approvals.",
            )}
          </span>
        </span>
      }
      action={
        <PermissionGate permission="view_user">
          <Link href="/users/contributors" className={cardLinkClass}>
            {t("home.viewAll", "View All")}
          </Link>
        </PermissionGate>
      }
      bodyClassName="gap-4"
    >
      {summary ? (
        <>
          <div className="flex min-w-0 flex-col gap-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-2xl font-semibold leading-none tabular-nums text-white">
                {overview.total.toLocaleString()}
              </p>
              <p className="text-xs text-gray-txt-50/70">
                {t("home.contributorsInTotal", "Applications in total")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SUMMARY_TILES.map((tile) => (
                <span
                  key={tile.key}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-foreground/5 px-2.5 py-1 text-xs font-medium ${tile.textClass}`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${tile.barClass}`}
                  />
                  <span>{t(tile.labelKey, tile.fallback)}</span>
                  <span className="font-semibold tabular-nums">
                    {overview.counts[tile.key].toLocaleString()}
                  </span>
                </span>
              ))}
            </div>

            {!overview.hasBreakdown && overview.total === 0 && (
              <p className="text-xs text-gray-txt-50/70">
                {t(
                  "home.noContributorData",
                  "Contributor data is not available yet.",
                )}
              </p>
            )}
          </div>

          <div className="min-w-0">
            {scopedGroups.length > 0 ? (
              <>
                <h3 className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-gray-txt-50/60">
                  {t("home.applicationsByScope", "Applications by scope")}
                </h3>

                <div className="grid max-h-56 grid-cols-1 gap-2.5 overflow-y-auto pr-1 custom-scrollbar sm:grid-cols-2">
                  {scopedGroups.map((group) => (
                    <div
                      key={group.scope}
                      className="rounded-xl border border-white/10 bg-foreground/5 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate text-sm font-medium text-white">
                          {getContributorScopeLabel(group.scope, t)}
                        </p>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-gray-txt-50/80">
                          {group.total.toLocaleString()}
                        </span>
                      </div>

                      <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-gray-txt-100/70">
                        <div
                          className="flex h-full overflow-hidden rounded-full"
                          style={{
                            width: `${Math.max(4, (group.total / maxGroupTotal) * 100)}%`,
                          }}
                        >
                          {group.statuses
                            .filter((item) => item.count > 0)
                            .map((item) => (
                              <span
                                key={item.status}
                                className={`${STATUS_BAR_CLASSES[item.status] ?? "bg-foreground/70"} h-full`}
                                style={{
                                  width: `${(item.count / Math.max(group.total, 1)) * 100}%`,
                                }}
                              />
                            ))}
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {group.statuses
                          .filter((item) => item.count > 0)
                          .map((item) => (
                            <span
                              key={item.status}
                              className={`inline-flex items-center gap-1 rounded-full border border-white/10 bg-foreground/5 px-2 py-0.5 text-[11px] font-medium ${
                                STATUS_TEXT_CLASSES[item.status] ??
                                "text-gray-txt-50"
                              }`}
                            >
                              <span>{statusLabel(t, item.status)}</span>
                              <span className="tabular-nums">{item.count}</span>
                            </span>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-gray-txt-50/70">
                {t(
                  "home.noContributorData",
                  "Contributor data is not available yet.",
                )}
              </p>
            )}
          </div>

          <PermissionGate permission="view_user">
            <Link
              href="/users/contributors?status=pending"
              className="primary-btn flex w-full items-center justify-center gap-2 !py-2.5 !text-sm sm:w-fit sm:px-5"
            >
              <UsersRound size={15} />
              {t("home.reviewApplications", "Review applications")}
              <ArrowRight size={15} />
            </Link>
          </PermissionGate>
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

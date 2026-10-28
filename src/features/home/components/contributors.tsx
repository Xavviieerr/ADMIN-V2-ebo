"use client";

import Link from "next/link";
import { UsersRound } from "lucide-react";
import { PermissionGate, StatusCard } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { useGetContributorsQuery } from "@/slice/requestSlice";
import type { Contributor } from "@/features/users/types";
import type { HomeStatsSummary } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
  compactActionClass,
} from "./dashboard-card";

function contributorName(contributor: Contributor): string {
  const name = [contributor.user.firstName, contributor.user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return name || contributor.user.username || "—";
}

function contributorInitials(contributor: Contributor): string {
  const initials = [contributor.user.firstName, contributor.user.lastName]
    .filter(Boolean)
    .map((part) => part.trim().charAt(0))
    .join("")
    .toUpperCase();

  return initials || contributor.user.username?.slice(0, 2).toUpperCase() || "?";
}

const Contributors = ({
  stats,
}: {
  stats: HomeStatsSummary | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    data: contributorData,
    isFetching,
    isError,
  } = useGetContributorsQuery({ page: 1, limit: 5 });
  const contributors = contributorData?.data?.items ?? [];

  const tiles = stats
    ? [
        {
          label: t("common.total", "Total"),
          value: stats.totalContributors ?? 0,
          tone: "text-white",
        },
        {
          label: t("common.approved", "Approved"),
          value: stats.approvedContributors ?? 0,
          tone: "text-green-400",
        },
        {
          label: t("common.pending", "Pending"),
          value: stats.pendingContributors ?? 0,
          tone: "text-amber-300",
        },
      ]
    : [];

  return (
    <DashboardCard
      title={t("common.contributors", "Contributors")}
      action={
        <PermissionGate permission="view_user">
          <Link href="/users?view=contributors" className={cardLinkClass}>
            {t("home.viewContributors", "View contributors")}
          </Link>
        </PermissionGate>
      }
    >
      {stats ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className="min-w-0 rounded-xl border border-gray-txt-50/15 p-3"
              >
                <p className="truncate text-[11px] text-gray-txt-50/70">
                  {tile.label}
                </p>
                <p
                  className={`mt-1 text-xl font-semibold tabular-nums ${tile.tone}`}
                >
                  {tile.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-gray-txt-50/10 pt-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
              {t("home.latestContributors", "Latest contributors")}
            </p>

            {contributors.length > 0 ? (
              <ul className="custom-scrollbar mt-3 max-h-[220px] space-y-1 overflow-y-auto pr-1">
                {contributors.map((contributor) => (
                  <li key={contributor.id}>
                    <Link
                      href={`/users/${contributor.user.id}?role=contributor&contributorId=${contributor.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-foreground/5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-[11px] font-semibold text-foreground">
                          {contributorInitials(contributor)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium capitalize text-white">
                            {contributorName(contributor)}
                          </p>
                          <p className="truncate text-xs text-gray-txt-50/70">
                            {contributor.expertise || contributor.user.username}
                          </p>
                        </div>
                      </div>

                      <StatusCard status={contributor.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : isError ? (
              <p className="mt-3 text-xs text-gray-txt-50/70">
                {t(
                  "home.noContributorData",
                  "Contributor data is not available yet.",
                )}
              </p>
            ) : isFetching ? (
              <p className="mt-3 text-xs text-gray-txt-50/70">
                {t("common.loading", "Loading...")}
              </p>
            ) : (
              <p className="mt-3 text-xs text-gray-txt-50/70">
                {t("common.noContributorsFound", "No contributors found")}
              </p>
            )}
          </div>

          <PermissionGate permission="view_user">
            <Link
              href="/users?view=contributors&status=pending"
              className={`${compactActionClass} mt-4 self-start`}
            >
              <UsersRound size={14} />
              {t("home.reviewApplications", "Review applications")}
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

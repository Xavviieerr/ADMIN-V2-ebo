"use client";

import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { HomeStatsSummary } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

const Community = ({ stats }: { stats: HomeStatsSummary | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const rows = stats
    ? [
        {
          label: t("home.members", "Members"),
          value: (stats.totalUsers ?? 0).toLocaleString(),
        },
        {
          label: t("home.flaggedPosts", "Flagged posts"),
          value: (stats.flaggedPosts ?? 0).toLocaleString(),
          tone: "text-red-400",
        },
        {
          label: t("home.contributorApplications", "Contributor applications"),
          value: [
            `${(stats.pendingContributors ?? 0).toLocaleString()} ${t(
              "common.pending",
              "Pending",
            )}`,
            `${(stats.approvedContributors ?? 0).toLocaleString()} ${t(
              "common.approved",
              "Approved",
            )}`,
          ],
          tone: "text-amber-300",
        },
      ]
    : [];

  return (
    <DashboardCard title={t("home.community", "Community")}>
      {stats ? (
        <>
          <p className="-mt-1 mb-3 text-xs leading-relaxed text-gray-txt-50/80">
            {t(
              "home.communityDesc",
              "Members, reports, and contributor applications.",
            )}
          </p>

          <dl className="divide-y divide-gray-txt-50/10">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-3 first:pt-0"
              >
                <dt className="min-w-0 break-words text-sm text-gray-txt-50">
                  {row.label}
                </dt>
                <dd
                  className={`min-w-0 break-words text-right text-sm font-semibold tabular-nums ${
                    row.tone ?? "text-white"
                  }`}
                >
                  {Array.isArray(row.value) ? (
                    <span className="flex flex-col items-end gap-0.5">
                      {row.value.map((line, index) => (
                        <span key={`${line}-${index}`}>{line}</span>
                      ))}
                    </span>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <PermissionGate permission="view_user">
            <Link
              href="/users?view=contributors&status=pending"
              className={`${compactActionClass} mt-auto self-start`}
            >
              <MessagesSquare size={14} />
              {t("home.reviewApplications", "Review applications")}
            </Link>
          </PermissionGate>
        </>
      ) : (
        <CardEmptyState
          message={t(
            "home.noCommunityData",
            "Community data is not available yet.",
          )}
          icon={<MessagesSquare size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default Community;

"use client";

import Link from "next/link";
import { UsersRound } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { usePermissions } from "@/hooks/usePermissions";
import type { ContentHealth, HomeStatsSummary } from "../types";
import { getHealthRows } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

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
  const approved = stats?.approvedContributors ?? 0;
  const pending = stats?.pendingContributors ?? 0;
  const total = stats?.totalContributors ?? 0;
  const emptySections = getHealthRows(contentHealth).filter(
    (row) =>
      (!row.permission || isSuperAdmin || hasPermission(row.permission)) &&
      row.section.count === 0,
  );

  return (
    <DashboardCard
      title={t("common.contributors", "Contributors")}
      className="md:p-5"
      bodyClassName="justify-between"
    >
      {stats ? (
        <>
          <div className="grid grid-cols-1 gap-2">
            <div className="rounded-xl bg-foreground/5 p-3">
              <p className="text-2xl font-semibold tabular-nums text-white">
                {approved.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-txt-50/70">
                {t("common.approved", "Approved")}
              </p>
            </div>
            <div className="rounded-xl bg-amber-500/10 p-3">
              <p className="text-2xl font-semibold tabular-nums text-amber-300">
                {pending.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-txt-50/70">
                {t("common.pending", "Pending")}
              </p>
            </div>
            <div className="rounded-xl bg-foreground/5 p-3">
              <p className="text-2xl font-semibold tabular-nums text-white">
                {total.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-txt-50/70">
                {t("home.contributorsInTotal", "contributors in total")}
              </p>
            </div>
          </div>

          <PermissionGate permission="view_user">
            <Link
              href="/users?view=contributors&status=pending"
              className={`${compactActionClass} mt-4 w-full justify-center`}
            >
              <UsersRound size={14} />
              {t("home.reviewApplications", "Review applications")}
            </Link>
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

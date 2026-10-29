"use client";

import Link from "next/link";
import moment from "moment";
import { Activity } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { usePermissions } from "@/hooks/usePermissions";
import type { ContentHealth as ContentHealthType } from "../types";
import { STATUS_BAR_COLORS, STATUS_TEXT_COLORS } from "../constants";
import { getHealthRows } from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  compactActionClass,
} from "./dashboard-card";

function percent(value: number, total: number): number {
  if (!total) return 0;
  return Math.max(0, Math.min(100, (value / total) * 100));
}

function lastAddedLabel(
  label: string | null,
  date: string | null,
  fallback: string,
): string {
  if (label) return label;
  if (!date) return fallback;
  return moment(date).format("MMM D");
}

const ContentHealth = ({ data }: { data: ContentHealthType | undefined }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, isSuperAdmin } = usePermissions();
  const rows = getHealthRows(data);
  const visibleRows = rows.filter(
    (row) =>
      !row.permission || isSuperAdmin || hasPermission(row.permission),
  );
  const totalPending = visibleRows.reduce(
    (sum, row) => sum + row.section.pending,
    0,
  );

  return (
    <DashboardCard
      title={t("home.contentHealth", "Content health")}
      action={
        <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
          {totalPending} {t("common.pendingReview", "Pending review")}
        </span>
      }
    >
      {visibleRows.length > 0 ? (
        <>
          <p className="-mt-1 mb-4 text-xs text-gray-txt-50/80">
            {t(
              "home.contentHealthDesc",
              "Approved, pending, and rejected entries across the archive.",
            )}
          </p>

          <div className="hidden overflow-hidden lg:block">
            <table className="w-full table-fixed text-left text-sm">
              <colgroup>
                <col style={{ width: "34%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "11%" }} />
                <col style={{ width: "18%" }} />
                <col style={{ width: "15%" }} />
              </colgroup>
              <thead>
                <tr className="border-b border-gray-txt-50/15 text-[11px] uppercase tracking-[0.12em] text-gray-txt-50/60">
                  <th className="pb-3 pr-4 font-medium">
                    {t("home.section", "Section")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.approved", "Approved")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.pending", "Pending")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("common.rejected", "Rejected")}
                  </th>
                  <th className="pb-3 pr-4 font-medium">
                    {t("home.lastAdded", "Last added")}
                  </th>
                  <th className="pb-3 text-right font-medium">
                    {t("home.open", "Open")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => {
                  const section = row.section;
                  const total = section.count;
                  return (
                    <tr
                      key={row.key}
                      className="border-b border-gray-txt-50/10 last:border-0"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-medium text-white">
                          {t(row.labelKey, row.fallback)}
                        </div>
                        <div className="mt-1 text-xs text-gray-txt-50/70">
                          {total.toLocaleString()} {t("common.total", "total")}
                        </div>
                        <div className="mt-2 flex h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-gray-txt-100/70">
                          <div
                            className={STATUS_BAR_COLORS.approved}
                            style={{ width: `${percent(section.approved, total)}%` }}
                          />
                          <div
                            className={STATUS_BAR_COLORS.pending}
                            style={{ width: `${percent(section.pending, total)}%` }}
                          />
                          <div
                            className={STATUS_BAR_COLORS.rejected}
                            style={{ width: `${percent(section.rejected, total)}%` }}
                          />
                        </div>
                      </td>
                      <td
                        className={`py-3 pr-4 tabular-nums ${STATUS_TEXT_COLORS.approved}`}
                      >
                        {section.approved}
                      </td>
                      <td
                        className={`py-3 pr-4 tabular-nums ${STATUS_TEXT_COLORS.pending}`}
                      >
                        {section.pending}
                      </td>
                      <td
                        className={`py-3 pr-4 tabular-nums ${STATUS_TEXT_COLORS.rejected}`}
                      >
                        {section.rejected}
                      </td>
                      <td className="truncate py-3 pr-4 text-xs text-gray-txt-50">
                        {lastAddedLabel(
                          section.lastAddedLabel,
                          section.lastAdded,
                          t("home.noData", "No data yet."),
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <PermissionGate permission={row.permission}>
                          <Link href={row.href} className={compactActionClass}>
                            {t("home.open", "Open")}
                          </Link>
                        </PermissionGate>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 lg:hidden">
            {visibleRows.map((row) => {
              const section = row.section;
              return (
                <div
                  key={row.key}
                  className="rounded-xl border border-gray-txt-50/15 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-white">
                        {t(row.labelKey, row.fallback)}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-txt-50/70">
                        {section.count.toLocaleString()} {t("common.total", "total")}
                      </p>
                    </div>
                    <PermissionGate permission={row.permission}>
                      <Link href={row.href} className={compactActionClass}>
                        {t("home.open", "Open")}
                      </Link>
                    </PermissionGate>
                  </div>

                  <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                    <div
                      className={STATUS_BAR_COLORS.approved}
                      style={{ width: `${percent(section.approved, section.count)}%` }}
                    />
                    <div
                      className={STATUS_BAR_COLORS.pending}
                      style={{ width: `${percent(section.pending, section.count)}%` }}
                    />
                    <div
                      className={STATUS_BAR_COLORS.rejected}
                      style={{ width: `${percent(section.rejected, section.count)}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <span className={STATUS_TEXT_COLORS.approved}>
                      {section.approved} {t("common.approved", "Approved")}
                    </span>
                    <span className={STATUS_TEXT_COLORS.pending}>
                      {section.pending} {t("common.pending", "Pending")}
                    </span>
                    <span className={STATUS_TEXT_COLORS.rejected}>
                      {section.rejected} {t("common.rejected", "Rejected")}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-txt-50/70">
                    {t("home.lastAdded", "Last added")}:{" "}
                    {lastAddedLabel(
                      section.lastAddedLabel,
                      section.lastAdded,
                      t("home.noData", "No data yet."),
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <CardEmptyState
          message={
            rows.length > 0
              ? t(
                  "home.noContentAccess",
                  "No content sections are available for your permissions.",
                )
              : t(
                  "home.noContentHealth",
                  "Content health data is not available yet.",
                )
          }
          icon={<Activity size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default ContentHealth;

"use client";

import Link from "next/link";
import { UsersRound } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { HomeStatsSummary } from "../types";
import {
  getContributorPieSegments,
  summarizeContributorApplications,
  type ContributorPieStatus,
} from "../utils/contributors";
import {
  STATUS_BAR_COLORS,
  STATUS_RING_COLORS,
  STATUS_TEXT_COLORS,
} from "../constants";
import {
  CardEmptyState,
  DashboardCard,
} from "./dashboard-card";

const DONUT_SIZE = 120;
const DONUT_RADIUS = 42;
const DONUT_STROKE = 14;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const SEGMENT_META: Record<
  ContributorPieStatus,
  {
    labelKey: string;
    fallback: string;
    textClass: string;
    barClass: string;
    ringClass: string;
  }
> = {
  pending: {
    labelKey: "common.pending",
    fallback: "Pending",
    textClass: STATUS_TEXT_COLORS.pending,
    barClass: STATUS_BAR_COLORS.pending,
    ringClass: STATUS_RING_COLORS.pending,
  },
  approved: {
    labelKey: "common.approved",
    fallback: "Approved",
    textClass: STATUS_TEXT_COLORS.approved,
    barClass: STATUS_BAR_COLORS.approved,
    ringClass: STATUS_RING_COLORS.approved,
  },
  rejected: {
    labelKey: "common.rejected",
    fallback: "Rejected",
    textClass: STATUS_TEXT_COLORS.rejected,
    barClass: STATUS_BAR_COLORS.rejected,
    ringClass: STATUS_RING_COLORS.rejected,
  },
  suspended: {
    labelKey: "common.suspended",
    fallback: "Suspended",
    textClass: STATUS_TEXT_COLORS.suspended,
    barClass: STATUS_BAR_COLORS.suspended,
    ringClass: STATUS_RING_COLORS.suspended,
  },
};

const Contributors = ({
  stats,
  className,
}: {
  stats: HomeStatsSummary | undefined;
  className?: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const summary = stats?.contributors;
  const overview = summarizeContributorApplications(summary);
  const pieSegments = getContributorPieSegments(overview);
  const visibleSegments = pieSegments.filter((segment) => segment.count > 0);
  const donutTotal = visibleSegments.reduce(
    (sum, segment) => sum + segment.count,
    0,
  );

  let cumulativeLength = 0;
  const donutSegments = visibleSegments.map((segment) => {
    const segmentLength = (segment.count / donutTotal) * DONUT_CIRCUMFERENCE;
    const offset = cumulativeLength;
    cumulativeLength += segmentLength;
    return { ...segment, segmentLength, offset };
  });

  return (
    <DashboardCard
      title={t("home.contributorApplications", "Contributor applications")}
      className={className}
      bodyClassName="gap-4"
    >
      {summary ? (
        <>
          <div className="flex min-w-0 flex-col gap-3">
            {donutTotal > 0 ? (
              <div className="flex min-w-0 flex-col items-center gap-4">
                <div className="flex flex-col items-center gap-2">
                <div className="relative h-36 w-36 shrink-0">
                  <svg
                    viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
                    className="h-full w-full"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <circle
                      cx={DONUT_SIZE / 2}
                      cy={DONUT_SIZE / 2}
                      r={DONUT_RADIUS}
                      fill="none"
                      strokeWidth={DONUT_STROKE}
                      className="stroke-gray-txt-50/10"
                    />
                    <g transform={`rotate(-90 ${DONUT_SIZE / 2} ${DONUT_SIZE / 2})`}>
                      {donutSegments.map((segment) => (
                        <circle
                          key={segment.status}
                          cx={DONUT_SIZE / 2}
                          cy={DONUT_SIZE / 2}
                          r={DONUT_RADIUS}
                          fill="none"
                          strokeWidth={DONUT_STROKE}
                          stroke="currentColor"
                          strokeDasharray={`${segment.segmentLength} ${
                            DONUT_CIRCUMFERENCE - segment.segmentLength
                          }`}
                          strokeDashoffset={-segment.offset}
                          className={SEGMENT_META[segment.status].ringClass}
                        />
                      ))}
                    </g>
                  </svg>
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    aria-label={`${overview.total.toLocaleString()} ${t(
                      "home.contributorsInTotal",
                      "Applications in total",
                    )}`}
                  >
                    <span className="text-2xl font-semibold leading-none tabular-nums text-white">
                      {overview.total.toLocaleString()}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-txt-50/70">
                  {t("home.contributorsInTotal", "Applications in total")}
                </p>
                </div>

                <ul className="flex w-full min-w-0 flex-col gap-2">
                  {pieSegments.map((segment) => {
                    const meta = SEGMENT_META[segment.status];
                    return (
                      <li
                        key={segment.status}
                        className="flex min-w-0 items-center justify-between gap-2 text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.barClass}`}
                          />
                          <span
                            className={`min-w-0 break-words font-medium ${meta.textClass}`}
                          >
                            {t(meta.labelKey, meta.fallback)}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
                          <span className="font-semibold text-white">
                            {segment.count.toLocaleString()}
                          </span>
                          <span className="text-gray-txt-50/60">
                            {segment.percentage.toFixed(1)}%
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <table className="sr-only">
                  <caption>
                    {t(
                      "home.contributorApplications",
                      "Contributor applications",
                    )}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">{t("home.status", "Status")}</th>
                      <th scope="col">
                        {t("home.applications", "Applications")}
                      </th>
                      <th scope="col">{t("home.share", "Share")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pieSegments.map((segment) => {
                      const meta = SEGMENT_META[segment.status];
                      return (
                        <tr key={segment.status}>
                          <th scope="row">
                            {t(meta.labelKey, meta.fallback)}
                          </th>
                          <td>{segment.count}</td>
                          <td>{segment.percentage.toFixed(1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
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
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-transparent px-4 py-2.5 text-sm font-medium text-gray-txt-50 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <UsersRound size={15} />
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

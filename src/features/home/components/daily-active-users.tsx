"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { CHART_COLORS } from "../constants";
import type { DailyActiveUsers as DailyActiveUsersType } from "../types";
import { CardEmptyState, DashboardCard } from "./dashboard-card";

const DailyActiveUsers = ({
  data,
}: {
  data: DailyActiveUsersType | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const daily = data?.daily ?? [];
  const todayLabel = t("home.todayLive", "Today");

  const chartData = daily.map((point) => ({
    ...point,
    count: Number(point.count) || 0,
    label:
      (point.label ?? "").toLowerCase() === "today"
        ? todayLabel
        : point.label,
  }));

  const stats = [
    {
      label: t("home.todayLive", "Today"),
      value: (Number(data?.todayLive) || 0).toLocaleString(),
    },
    {
      label: t("common.totalLogins", "Total logins"),
      value: (Number(data?.totalLogins) || 0).toLocaleString(),
    },
    {
      label: t("home.avgActiveDays", "Avg. active days / user"),
      value: data?.avgActiveDaysPerUser ?? "0.0",
    },
    {
      label: t("home.sevenDayRetention", "7-day retention"),
      value: `${data?.sevenDayRetention ?? 0}%`,
    },
  ];

  return (
    <DashboardCard
      title={t("home.dailyActiveUsers", "Daily active users")}
      action={
        <span className="rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-[11px] font-medium text-green-400">
          {data?.todayLive ?? 0} {t("home.todayLive", "Today")}
        </span>
      }
    >
      {data ? (
        <>
          {chartData.length > 0 ? (
            <div className="h-[160px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 18, right: 4, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_COLORS.GRID}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: CHART_COLORS.AXIS, fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    width={28}
                    tick={{ fill: CHART_COLORS.AXIS, fontSize: 10 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(245, 222, 179, 0.06)" }}
                    contentStyle={{
                      background: "#161616",
                      border: "1px solid #2A2A2A",
                      borderRadius: 12,
                      color: "#f5f5f5",
                      fontSize: 12,
                    }}
                    labelStyle={{ color: CHART_COLORS.AXIS }}
                  />
                  <Bar
                    dataKey="count"
                    fill={CHART_COLORS.BAR}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  >
                    <LabelList
                      dataKey="count"
                      position="top"
                      fill={CHART_COLORS.AXIS}
                      fontSize={10}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="flex h-[160px] items-center justify-center rounded-xl border border-dashed border-gray-txt-50/20 text-xs text-gray-txt-50/70">
              {t("home.noData", "No data yet.")}
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-txt-50/10 pt-4">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0">
                <dt className="truncate text-[11px] text-gray-txt-50/70">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 text-sm font-semibold tabular-nums text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <CardEmptyState
          message={t(
            "home.noDailyActiveUsers",
            "Daily activity data is not available yet.",
          )}
          icon={<Activity size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default DailyActiveUsers;

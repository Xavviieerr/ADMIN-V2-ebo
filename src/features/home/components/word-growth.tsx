"use client";

import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { CHART_COLORS } from "../constants";
import type { GrowthPoint } from "../types";
import { pickGrowthPeriod, sumGrowth } from "../utils/dashboard";
import { CardEmptyState, DashboardCard } from "./dashboard-card";

const WordGrowth = ({
  weekly,
  monthly,
  className,
}: {
  weekly: GrowthPoint[] | undefined;
  monthly: GrowthPoint[] | undefined;
  className?: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [period, setPeriod] = useState<"weekly" | "monthly">(() =>
    pickGrowthPeriod(weekly, monthly),
  );

  const data = (period === "weekly" ? weekly ?? [] : monthly ?? []).map(
    (point) => ({ ...point, count: Number(point.count) || 0 }),
  );
  const total = sumGrowth(data);
  const hasData = data.length > 0;

  return (
    <DashboardCard
      title={t("home.wordGrowth", "Dictionary word growth")}
      className={className}
      action={
        <div className="flex rounded-lg border border-gray-txt-50/20 p-0.5">
          {(["weekly", "monthly"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setPeriod(option)}
              aria-pressed={period === option}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                period === option
                  ? "bg-foreground text-primary-bg"
                  : "text-gray-txt-50 hover:text-white",
              )}
            >
              {option === "weekly"
                ? t("home.weekly", "Weekly")
                : t("home.monthly", "Monthly")}
            </button>
          ))}
        </div>
      }
    >
      {hasData ? (
        <>
          <div className="mb-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-white">
              {total.toLocaleString()}
            </span>
            <span className="text-xs text-gray-txt-50">
              {period === "weekly"
                ? t("home.wordsAddedThisWeek", "words added this week")
                : t("home.wordsAddedThisMonth", "words added this month")}
            </span>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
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
                  tick={{ fill: CHART_COLORS.AXIS, fontSize: 11 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  width={32}
                  tick={{ fill: CHART_COLORS.AXIS, fontSize: 11 }}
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
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {total === 0 ? (
            <p className="mt-2 text-xs text-gray-txt-50/70">
              {t("home.noWordsAdded", "No words added in this period.")}
            </p>
          ) : null}
        </>
      ) : (
        <CardEmptyState
          message={t("home.noGrowthData", "Word growth data is not available yet.")}
          icon={<BarChart3 size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default WordGrowth;

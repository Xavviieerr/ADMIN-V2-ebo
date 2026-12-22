import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { CHART_COLORS } from "../../constants";

export type BreakdownPieSlice = {
  key: string;
  label: string;
  value: number;
  color: string;
};

/**
 * Pie chart with an explicit legend so every supplied count, including zeros,
 * stays readable next to its slice.
 */
export function BreakdownPieChart({
  slices,
  total,
  emptyLabel,
  totalCaption,
}: {
  slices: BreakdownPieSlice[];
  total: number;
  emptyLabel?: string;
  totalCaption?: string;
}) {
  const hasPositiveSlice = slices.some((slice) => slice.value > 0);

  return (
    <div className="flex flex-1 flex-col">
      {hasPositiveSlice ? (
        <div className="flex flex-col items-center">
          <div className="relative h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  outerRadius={66}
                  innerRadius={46}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.key} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#161616",
                    border: "1px solid #2A2A2A",
                    borderRadius: 12,
                    color: "#f5f5f5",
                    fontSize: 12,
                  }}
                  labelStyle={{ color: CHART_COLORS.AXIS }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
              aria-label={`${total.toLocaleString()}${
                totalCaption ? ` ${totalCaption}` : ""
              }`}
            >
              <span className="text-2xl font-semibold leading-none tabular-nums text-white">
                {total.toLocaleString()}
              </span>
              {totalCaption ? (
                <span className="mt-1 max-w-20 text-center text-[10px] leading-tight text-gray-txt-50/75">
                  {totalCaption}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : emptyLabel ? (
        <p className="flex h-[120px] items-center justify-center text-center text-xs text-gray-txt-50/70">
          {emptyLabel}
        </p>
      ) : null}

      <ul className="mt-2 space-y-2">
        {slices.map((slice) => {
          const share = total ? Math.round((slice.value / total) * 100) : 0;

          return (
            <li
              key={slice.key}
              className="flex min-w-0 items-center justify-between gap-3 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-gray-txt-50">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{slice.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-white">
                {slice.value.toLocaleString()}
                <span className="ml-1.5 text-gray-txt-50/70">{share}%</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import type { BreakdownTone } from "../../utils/breakdowns";

export type BreakdownDisplayRow = {
  key: string;
  label: string;
  value: number;
  tone: BreakdownTone;
};

const TONE_BAR_CLASSES: Record<BreakdownTone, string> = {
  neutral: "bg-foreground/70",
  positive: "bg-emerald-500/70",
  warning: "bg-amber-400/70",
  critical: "bg-rose-500/70",
  info: "bg-sky-400/70",
  muted: "bg-gray-400/60",
  accent: "bg-[#39BCCB]/80",
};

function percentage(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function BreakdownMetricList({
  rows,
  total,
  className = "space-y-3",
}: {
  rows: BreakdownDisplayRow[];
  total: number;
  className?: string;
}) {
  return (
    <ul className={className}>
      {rows.map((row) => {
        const share = percentage(row.value, total);
        const width = total
          ? Math.max(row.value > 0 ? 4 : 0, (row.value / total) * 100)
          : 0;

        return (
          <li key={row.key} className="min-w-0">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate text-gray-txt-50">{row.label}</span>
              <span className="shrink-0 tabular-nums text-white">
                {row.value.toLocaleString()}
                <span className="ml-1.5 text-gray-txt-50/70">{share}%</span>
              </span>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70"
              aria-hidden="true"
            >
              <div
                className={`h-full rounded-full ${TONE_BAR_CLASSES[row.tone]}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

import type { ReactNode } from "react";
import {
  CardEmptyState,
  DashboardCard,
} from "../dashboard-card";

type BreakdownCardProps = {
  title: string;
  action?: ReactNode;
  breakdown: {
    total: number;
  } | null;
  totalCaption?: string;
  showTotal?: boolean;
  emptyMessage: string;
  emptyIcon?: ReactNode;
  children?: ReactNode;
};

export function BreakdownCard({
  title,
  action,
  breakdown,
  totalCaption,
  showTotal = true,
  emptyMessage,
  emptyIcon,
  children,
}: BreakdownCardProps) {
  return (
    <DashboardCard title={title} action={action} className="h-full">
      {breakdown ? (
        <>
          {showTotal && totalCaption ? (
            <div className="mb-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-3xl font-semibold leading-none tabular-nums text-white">
                {breakdown.total.toLocaleString()}
              </span>
              <span className="text-xs text-gray-txt-50/75">{totalCaption}</span>
            </div>
          ) : null}
          {children}
        </>
      ) : (
        <CardEmptyState message={emptyMessage} icon={emptyIcon} />
      )}
    </DashboardCard>
  );
}

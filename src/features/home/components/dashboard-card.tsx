import React from "react";
import { cn } from "@/lib/utils";

export const cardLinkClass =
  "inline-flex items-center gap-1.5 text-xs font-medium text-gray-txt-50 transition-colors hover:text-foreground";

export const compactActionClass =
  "inline-flex items-center gap-1.5 rounded-lg border border-gray-txt-50/25 px-3 py-1.5 text-xs font-medium text-gray-txt-50 transition-colors hover:border-foreground/60 hover:text-foreground";

export function DashboardCard({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-secondary-bg p-5 shadow md:p-6",
        className,
      )}
    >
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-gray-txt-50/20 pb-4">
        <h2 className="min-w-0 text-lg font-semibold text-white md:text-xl">
          {title}
        </h2>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className={cn("flex min-w-0 flex-1 flex-col pt-4", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}

export function CardEmptyState({
  message,
  icon,
  action,
  className,
}: {
  message: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center",
        className,
      )}
    >
      {icon ? <div className="text-gray-txt-50/50">{icon}</div> : null}
      <p className="max-w-[28ch] text-sm text-gray-txt-50">{message}</p>
      {action}
    </div>
  );
}

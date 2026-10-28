"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { TopUser } from "../types";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

function displayName(user: TopUser): string {
  return [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
}

function activeDays(user: TopUser): number {
  return Number(user.active_days) || 0;
}

const MostActiveContributors = ({
  data,
}: {
  data: TopUser[] | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const users = (data ?? []).slice(0, 5);
  const maxDays = Math.max(...users.map(activeDays), 1);

  return (
    <DashboardCard
      title={t("home.mostActiveContributors", "Most active contributors")}
      action={
        <PermissionGate permission="view_user">
          <Link href="/users" className={cardLinkClass}>
            {t("home.viewAll", "View All")}
          </Link>
        </PermissionGate>
      }
    >
      {users.length > 0 ? (
        <ul className="custom-scrollbar max-h-[300px] space-y-4 overflow-y-auto pr-1">
          {users.map((user, index) => {
            const name = displayName(user) || user.email;
            const days = activeDays(user);

            return (
              <li key={user.id} className="min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-[11px] font-semibold tabular-nums text-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium capitalize text-white">
                        {name}
                      </p>
                      <p className="truncate text-xs text-gray-txt-50/70">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums text-white">
                      {days.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-gray-txt-50/70">
                      {t("common.activeDays", "Active Days")}
                    </p>
                  </div>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-txt-100/70">
                  <div
                    className="h-full rounded-full bg-foreground/70"
                    style={{
                      width: `${Math.max(6, (days / maxDays) * 100)}%`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <CardEmptyState
          message={t("home.nothingHere", "Nothing to see here.")}
          icon={<UserRound size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default MostActiveContributors;

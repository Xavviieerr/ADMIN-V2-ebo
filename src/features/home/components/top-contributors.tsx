"use client";

import Link from "next/link";
import { Trophy } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import type { TopContributor } from "../types";
import {
  getTopContributorCount,
  getTopContributorName,
} from "../utils/dashboard";
import {
  CardEmptyState,
  DashboardCard,
  cardLinkClass,
} from "./dashboard-card";

const TopContributors = ({
  data,
}: {
  data: TopContributor[] | undefined;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const contributors = (data ?? []).slice(0, 5);

  return (
    <DashboardCard
      title={t("home.topContributors", "Top contributors")}
      action={
        <PermissionGate permission="view_user">
          <Link href="/users?view=contributors" className={cardLinkClass}>
            {t("home.viewAll", "View All")}
          </Link>
        </PermissionGate>
      }
    >
      {contributors.length > 0 ? (
        <ul className="custom-scrollbar max-h-[280px] space-y-3 overflow-y-auto pr-1">
          {contributors.map((contributor, index) => {
            const name = getTopContributorName(
              contributor,
              t("common.contributor", "Contributor"),
            );
            const count = getTopContributorCount(contributor);
            const email = contributor.email ?? contributor.user?.email;

            return (
              <li
                key={contributor.id ?? contributor.user?.id ?? index}
                className="flex items-center justify-between gap-3 border-b border-gray-txt-50/10 pb-3 last:border-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-[11px] font-semibold tabular-nums text-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium capitalize text-white">
                      {name}
                    </p>
                    {email ? (
                      <p className="truncate text-xs text-gray-txt-50/70">
                        {email}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums text-white">
                    {count.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-gray-txt-50/70">
                    {t("common.activity", "Activity")}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <CardEmptyState
          message={t(
            "home.noTopContributors",
            "No contributor activity yet.",
          )}
          icon={<Trophy size={28} />}
        />
      )}
    </DashboardCard>
  );
};

export default TopContributors;

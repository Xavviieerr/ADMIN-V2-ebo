"use client";

import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getContributorScopeLabel } from "../../constants";
import type {
  ContributorReviewer,
  ContributorScopeRecord,
} from "../../types";
import ContributorActionsMenu from "./contributor-actions-menu";

type ContributorScopeCardProps = {
  contributorId: string;
  scope: ContributorScopeRecord;
};

const ContributorScopeCard = ({
  contributorId,
  scope,
}: ContributorScopeCardProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const contributionsHref = `/users/contributors/${contributorId}/scopes/${scope.id}`;

  const reviewers = [
    {
      label: t("common.approvedBy", "Approved by"),
      reviewer: scope.approvedBy,
    },
    {
      label: t("common.rejectedBy", "Rejected by"),
      reviewer: scope.rejectedBy,
    },
    {
      label: t("common.suspendedBy", "Suspended by"),
      reviewer: scope.suspendedBy,
    },
  ].filter(
    (row): row is { label: string; reviewer: ContributorReviewer } =>
      Boolean(row.reviewer),
  );

  return (
    <article className="dark-box flex min-w-0 flex-col gap-4 p-4 sm:p-5">
      <Link href={contributionsHref} className="group flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-semibold text-white transition-colors group-hover:text-foreground">
              {getContributorScopeLabel(scope.scope, t)}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs text-gray-500">
              {scope.expertise || t("common.noExpertise", "No expertise added")}
            </p>
          </div>
          <StatusCard status={scope.status} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white/5 px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">
              {t("common.submissionCount", "Submission count")}
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">
              {scope.submissionCount ?? 0}
            </p>
          </div>
          <div className="rounded-lg bg-white/5 px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">
              {t("common.approvedCount", "Approved count")}
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">
              {scope.approvedCount ?? 0}
            </p>
          </div>
        </div>

        {reviewers.length > 0 ? (
          <div className="space-y-1 rounded-lg bg-white/5 px-3 py-2">
            {reviewers.map(({ label, reviewer }) => (
              <p
                key={label}
                className="flex flex-wrap items-start justify-between gap-x-3 gap-y-0.5 text-xs text-gray-500"
              >
                <span>{label}</span>
                <span className="break-words text-right font-medium text-gray-300">
                  {reviewer.firstName} {reviewer.lastName}
                </span>
              </p>
            ))}
          </div>
        ) : null}
      </Link>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <Link
          href={contributionsHref}
          className="primary-btn inline-flex items-center gap-2 rounded px-3 py-2 text-xs font-medium sm:px-4"
        >
          <FileText className="h-4 w-4" />
          {t("common.viewContributions", "View contributions")}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <ContributorActionsMenu
          contributorId={scope.id}
          reinstateId={contributorId}
          status={scope.status}
          context="scope"
        />
      </div>
    </article>
  );
};

export default ContributorScopeCard;

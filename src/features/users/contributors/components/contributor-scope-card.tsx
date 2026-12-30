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
  variant?: "row" | "card";
};

const ContributorScopeCard = ({
  contributorId,
  scope,
  variant = "card",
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

  const scopeLabel = getContributorScopeLabel(scope.scope, t);
  const expertise = scope.expertise || t("common.noExpertise", "No expertise added");

  if (variant === "row") {
    return (
      <tr className="transition-colors hover:bg-[#2a2a2a]/50">
        <td className="px-3 py-3 text-xs font-medium text-white xl:px-5 xl:py-4 xl:text-sm">
          <div className="flex min-w-0 flex-col gap-1">
            <Link
              href={contributionsHref}
              className="break-words font-semibold text-white transition-colors hover:text-foreground hover:underline"
            >
              {scopeLabel}
            </Link>
            <span className="break-words text-xs font-normal text-gray-400">
              {expertise}
            </span>
          </div>
        </td>
        <td className="px-3 py-3 text-xs xl:px-5 xl:py-4 xl:text-sm">
          <StatusCard status={scope.status} />
        </td>
        <td className="px-3 py-3 text-xs font-medium tabular-nums text-gray-300 xl:px-5 xl:py-4 xl:text-sm">
          {scope.submissionCount ?? 0}
        </td>
        <td className="px-3 py-3 text-xs font-medium tabular-nums text-gray-300 xl:px-5 xl:py-4 xl:text-sm">
          {scope.approvedCount ?? 0}
        </td>
        <td className="px-3 py-3 text-xs text-gray-300 xl:px-5 xl:py-4 xl:text-sm">
          {reviewers.length > 0 ? (
            <div className="flex min-w-0 flex-col gap-1">
              {reviewers.map(({ label, reviewer }) => (
                <span key={label} className="flex min-w-0 flex-wrap gap-x-2">
                  <span className="text-gray-500">{label}:</span>
                  <span className="break-words font-medium text-gray-300">
                    {reviewer.firstName} {reviewer.lastName}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <span className="text-gray-500">-</span>
          )}
        </td>
        <td className="px-3 py-3 xl:px-5 xl:py-4">
          <div className="flex items-center justify-end gap-2">
            <Link
              href={contributionsHref}
              className="secondary-btn inline-flex items-center gap-1.5 whitespace-nowrap !px-3 !py-2 text-xs"
            >
              <FileText className="h-3.5 w-3.5" />
              {t("common.viewContributions", "View contributions")}
            </Link>
            <ContributorActionsMenu
              contributorId={scope.id}
              reinstateId={contributorId}
              status={scope.status}
              context="scope"
            />
          </div>
        </td>
      </tr>
    );
  }

  return (
    <article className="dark-box flex w-full min-w-0 flex-col gap-4 p-4 sm:p-5">
      <Link
        href={contributionsHref}
        className="group flex w-full min-w-0 flex-col gap-3"
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="break-words text-base font-semibold text-white transition-colors group-hover:text-foreground">
              {scopeLabel}
            </h3>
            <p className="mt-1 break-words text-xs text-gray-500">
              {expertise}
            </p>
          </div>
          <StatusCard status={scope.status} />
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          <div className="min-w-0 rounded-lg bg-white/5 px-3 py-2">
            <p className="break-words text-[11px] uppercase tracking-wide text-gray-500">
              {t("common.submissionCount", "Submission count")}
            </p>
            <p className="mt-0.5 text-lg font-semibold tabular-nums text-white">
              {scope.submissionCount ?? 0}
            </p>
          </div>
          <div className="min-w-0 rounded-lg bg-white/5 px-3 py-2">
            <p className="break-words text-[11px] uppercase tracking-wide text-gray-500">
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

      <div className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <Link
          href={contributionsHref}
          className="secondary-btn inline-flex max-w-full items-center gap-2 rounded-full !px-4 !py-2 text-xs font-medium"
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

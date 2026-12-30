"use client";

import { AlertCircle, Layers } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import type { ContributorScopeRecord } from "../../types";
import ContributorScopeCard from "./contributor-scope-card";

type ContributorScopesTabProps = {
  contributorId: string;
  scopes: ContributorScopeRecord[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
};

const ContributorScopesTab = ({
  contributorId,
  scopes,
  isLoading,
  isError,
  error,
  onRetry,
}: ContributorScopesTabProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (isLoading) {
    return (
      <div className="flex min-h-56 items-center justify-center rounded bg-[#1E1E1E]">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded border border-white/10 bg-[#1E1E1E] p-8 text-center">
        <AlertCircle className="h-7 w-7 text-red-400" />
        <p className="text-sm text-gray-300">
          {getErrorMessage(
            error,
            t("common.errorLoadingScopes", "Failed to load scopes"),
          )}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md bg-gray-600 px-4 py-2 text-sm text-white transition-colors hover:bg-gray-700"
        >
          {t("common.retry", "Retry")}
        </button>
      </div>
    );
  }

  if (scopes.length === 0) {
    return (
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded border border-white/10 bg-[#1E1E1E] p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
          <Layers className="h-6 w-6 text-gray-400" />
        </div>
        <p className="text-sm font-medium text-white">
          {t("common.noScopeApplications", "No scope applications yet.")}
        </p>
        <p className="max-w-sm text-xs text-gray-500">
          {t(
            "common.noScopeApplicationsDesc",
            "This contributor has not applied for any scopes.",
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0">
      <div className="hidden w-full min-w-0 overflow-hidden rounded bg-[#1E1E1E] lg:block">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-white/10 bg-gray-txt-100 text-sm font-medium sm:text-base">
              <tr>
                <th scope="col" className="p-4 text-left font-medium text-white xl:px-5">
                  {t("common.scope", "Scope")}
                </th>
                <th scope="col" className="p-4 text-left font-medium text-white xl:px-5">
                  {t("common.status", "Status")}
                </th>
                <th scope="col" className="p-4 text-left font-medium text-white xl:px-5">
                  {t("common.submissions", "Submissions")}
                </th>
                <th scope="col" className="p-4 text-left font-medium text-white xl:px-5">
                  {t("common.approved", "Approved")}
                </th>
                <th scope="col" className="p-4 text-left font-medium text-white xl:px-5">
                  {t("common.reviewedBy", "Reviewed by")}
                </th>
                <th scope="col" className="p-4 text-right font-medium text-white xl:px-5">
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {scopes.map((scope) => (
                <ContributorScopeCard
                  key={scope.id}
                  contributorId={contributorId}
                  scope={scope}
                  variant="row"
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-col gap-4 lg:hidden">
        {scopes.map((scope) => (
          <ContributorScopeCard
            key={scope.id}
            contributorId={contributorId}
            scope={scope}
            variant="card"
          />
        ))}
      </div>
    </div>
  );
};

export default ContributorScopesTab;

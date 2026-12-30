"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { GoBackButton } from "@/features/shared";
import {
  useGetContributorByIdQuery,
  useGetContributorScopesQuery,
} from "@/slice/requestSlice";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import { extractContributorScopes } from "./utils";
import ContributorDetailHeader from "./components/contributor-detail-header";
import ContributorDetailTabs, {
  type ContributorDetailTab,
} from "./components/contributor-detail-tabs";
import ContributorProfileTab from "./components/contributor-profile-tab";
import ContributorScopesTab from "./components/contributor-scopes-tab";

const ContributorDetailFeature = ({
  contributorId,
  initialTab = "profile",
}: {
  contributorId: string;
  initialTab?: ContributorDetailTab;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [activeTab, setActiveTab] =
    useState<ContributorDetailTab>(initialTab);

  const { data, isLoading, isError, error, refetch } =
    useGetContributorByIdQuery({ contributorId });

  const contributor = data?.data;
  const userId = contributor?.user?.id;

  const scopesQuery = useGetContributorScopesQuery(
    { userId: userId ?? "" },
    { skip: !userId },
  );

  const scopes = extractContributorScopes(scopesQuery.data);

  if (isLoading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !contributor) {
    return (
      <div className="min-h-screen bg-[#18191f] p-4 text-white md:p-6 lg:p-8">
        <GoBackButton fallbackHref="/users/contributors" />
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm text-gray-300">
            {getErrorMessage(
              error,
              t("common.errorLoadingContributor", "Failed to load contributor"),
            )}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md bg-gray-600 px-4 py-2 text-sm text-white transition-colors hover:bg-gray-700"
          >
            {t("common.retry", "Retry")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-w-0 overflow-x-clip bg-[#18191f] p-4 text-white md:p-6 lg:p-8">
      <GoBackButton fallbackHref="/users/contributors" />

      <ContributorDetailHeader contributor={contributor} />

      <ContributorDetailTabs
        activeTab={activeTab}
        scopeCount={scopes.length}
        onChange={setActiveTab}
      />

      {activeTab === "profile" ? (
        <ContributorProfileTab contributor={contributor} />
      ) : (
        <ContributorScopesTab
          contributorId={contributor.id}
          scopes={scopes}
          isLoading={scopesQuery.isLoading || scopesQuery.isUninitialized}
          isError={scopesQuery.isError}
          error={scopesQuery.error}
          onRetry={() => scopesQuery.refetch()}
        />
      )}
    </div>
  );
};

export default ContributorDetailFeature;

"use client";

import { AlertCircle, FileText } from "lucide-react";
import Image from "next/image";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { GoBackButton, StatusCard } from "@/features/shared";
import {
  useGetContributorByIdQuery,
  useGetContributorScopesQuery,
} from "@/slice/requestSlice";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import { getContributorScopeLabel } from "../constants";
import { extractContributorScopes } from "./utils";

type ScopeContributionsFeatureProps = {
  contributorId: string;
  scopeId: string;
};

const ScopeContributionsFeature = ({
  contributorId,
  scopeId,
}: ScopeContributionsFeatureProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const contributorQuery = useGetContributorByIdQuery({ contributorId });
  const contributor = contributorQuery.data?.data;
  const userId = contributor?.user?.id;

  const scopesQuery = useGetContributorScopesQuery(
    { userId: userId ?? "" },
    { skip: !userId },
  );

  const scopes = extractContributorScopes(scopesQuery.data);
  const scope = scopes.find((item) => item.id === scopeId);

  const isLoading =
    contributorQuery.isLoading ||
    scopesQuery.isLoading ||
    scopesQuery.isUninitialized;

  const isError =
    contributorQuery.isError || scopesQuery.isError || (!isLoading && !scope);

  const error = contributorQuery.error ?? scopesQuery.error;

  return (
    <div className="min-h-screen w-full bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
      <GoBackButton link={`/users/contributors/${contributorId}`} />

      {isLoading ? (
        <div className="flex h-[60vh] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : isError || !scope ? (
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm text-gray-300">
            {error
              ? getErrorMessage(
                  error,
                  t("common.errorLoadingScope", "Failed to load scope"),
                )
              : t("common.scopeNotFound", "Scope application not found.")}
          </p>
        </div>
      ) : (
        <>
          <header className="dark-box mb-6 rounded-xl p-4 py-5 sm:p-6 md:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
                {contributor ? (
                  <Image
                    src={
                      contributor.user.profilePictureUrl ||
                      "/default-avatar.svg"
                    }
                    alt={`${contributor.user.firstName} ${contributor.user.lastName}`}
                    width={56}
                    height={56}
                    className="h-12 w-12 shrink-0 rounded-full object-cover sm:h-14 sm:w-14"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">
                    {t("common.contributor", "Contributor")}
                  </p>
                  <h1 className="break-words text-lg font-semibold text-white sm:text-xl">
                    {contributor
                      ? `${contributor.user.firstName} ${contributor.user.lastName}`.trim() ||
                        contributor.user.username
                      : "—"}
                  </h1>
                  <p className="break-words text-sm text-gray-400">
                    {t("common.scope", "Scope")}:{" "}
                    {getContributorScopeLabel(scope.scope, t)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <StatusCard status={scope.status} size="md" />
                <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
                  {t("common.submissions", "Submissions")}:{" "}
                  <span className="font-semibold text-white">
                    {scope.submissionCount ?? 0}
                  </span>
                </div>
                <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
                  {t("common.approved", "Approved")}:{" "}
                  <span className="font-semibold text-white">
                    {scope.approvedCount ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <section className="dark-box flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl p-4 text-center sm:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
              <FileText className="h-7 w-7 text-gray-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              {t("common.scopeContributions", "Scope contributions")}
            </h2>
            <p className="max-w-md text-sm text-gray-400">
              {t(
                "common.scopeContributionsComingSoon",
                "The list of contributions made in this scope is not available yet. Please check back later.",
              )}
            </p>
          </section>
        </>
      )}
    </div>
  );
};

export default ScopeContributionsFeature;

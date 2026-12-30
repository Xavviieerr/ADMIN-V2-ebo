import { AlertCircle } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { GoBackButton, LocaleWrapper, StatusCard } from "@/features/shared";
import { buildViewHref } from "@/features/shared/navigation/origin";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { getErrorMessage } from "@/utils/errorHandler";
import { fetchContributorForServer, fetchContributorScopesForServer } from "./api";
import { extractContributorScopes } from "./utils";
import {
  getScopeContributionConfig,
  parseScopeContributionQuery,
} from "./scope-contributions/config";
import { loadScopeContributions } from "./scope-contributions/loader";
import type { ScopeContributionListData } from "./scope-contributions/types";
import ScopeContributionsList from "./scope-contributions/components/scope-contributions-list";
import ScopeContributionsPagination from "./scope-contributions/components/scope-contributions-pagination";
import ScopeContributionsToolbar from "./scope-contributions/components/scope-contributions-toolbar";

type ScopeContributionsFeatureProps = {
  contributorId: string;
  scopeId: string;
  searchParams?: Record<string, string | string[] | undefined>;
};

const ScopeContributionsFeature = async ({
  contributorId,
  scopeId,
  searchParams = {},
}: ScopeContributionsFeatureProps) => {
  const token = await getServerAccessToken();
  if (!token) redirect("/login");

  let contributor;
  let scopes;
  try {
    contributor = await fetchContributorForServer(contributorId, token);
    scopes = await fetchContributorScopesForServer(
      contributor.user.id,
      token,
    );
  } catch (error) {
    return (
      <div className="min-h-screen w-full min-w-0 bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
        <GoBackButton fallbackHref={`/users/contributors/${contributorId}`} />
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm text-gray-300">
            {getErrorMessage(error, "Failed to load scope")}
          </p>
        </div>
      </div>
    );
  }

  const scope = extractContributorScopes({ data: scopes }).find(
    (item) => item.id === scopeId,
  );
  const config = getScopeContributionConfig(scope?.scope);

  if (!scope || !config) {
    return (
      <div className="min-h-screen w-full min-w-0 bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
        <GoBackButton fallbackHref={`/users/contributors/${contributorId}`} />
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm text-gray-300">
            <LocaleWrapper
              item="common.scopeNotFound"
              fallback="Scope application not found."
            />
          </p>
        </div>
      </div>
    );
  }

  const basePath = `/users/contributors/${contributorId}/scopes/${scopeId}`;
  const viewOrigin = buildViewHref(basePath, searchParams);
  const query = parseScopeContributionQuery(searchParams, config);

  let data: ScopeContributionListData | null = null;
  let loadError: unknown = null;
  try {
    data = await loadScopeContributions({
      scope: config.scope,
      userId: contributor.user.id,
      token,
      config,
      query,
    });
  } catch (error) {
    loadError = error;
  }

  if (data && data.totalPages > 0 && query.page > data.totalPages) {
    const params = new URLSearchParams();
    if (query.search) params.set("search", query.search);
    if (query.status) params.set("status", query.status);
    if (query.sort && query.sort !== config.defaultSort) {
      params.set("sort", query.sort);
    }
    params.set("page", String(data.totalPages));
    redirect(`${basePath}?${params.toString()}`);
  }

  const displayName =
    `${contributor.user.firstName} ${contributor.user.lastName}`.trim() ||
    contributor.user.username;
  const hasActiveFilters = Boolean(
    query.search ||
      query.status ||
      (query.sort && query.sort !== config.defaultSort),
  );

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-[#18191f] p-3 pb-20 font-plus-sans text-white sm:p-4 md:p-6 lg:p-8">
      <GoBackButton fallbackHref={`/users/contributors/${contributorId}`} />

      <header className="dark-box mb-6 rounded-xl p-4 py-5 sm:p-6 md:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
            <Image
              src={contributor.user.profilePictureUrl || "/default-avatar.svg"}
              alt={displayName}
              width={56}
              height={56}
              className="h-12 w-12 shrink-0 rounded-full object-cover sm:h-14 sm:w-14"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-500">
                <LocaleWrapper item="common.contributor" fallback="Contributor" />
              </p>
              <h1 className="break-words text-lg font-semibold text-white sm:text-xl">
                {displayName}
              </h1>
              <p className="break-words text-sm text-gray-400">
                <LocaleWrapper item="common.scope" fallback="Scope" />:{" "}
                <LocaleWrapper item={config.labelKey} fallback={config.label} />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusCard status={scope.status} size="md" />
            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
              <LocaleWrapper item="common.submissions" fallback="Submissions" />:{" "}
              <span className="font-semibold text-white">
                {scope.submissionCount ?? 0}
              </span>
            </div>
            <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400">
              <LocaleWrapper item="common.approved" fallback="Approved" />:{" "}
              <span className="font-semibold text-white">
                {scope.approvedCount ?? 0}
              </span>
            </div>
          </div>
        </div>
      </header>

      <ScopeContributionsToolbar
        basePath={basePath}
        defaultSort={config.defaultSort}
        scopeLabelKey={config.labelKey}
        scopeLabelFallback={config.label}
        statusOptions={config.statusOptions}
        sortOptions={config.sortOptions}
      />

      {!data ? (
        <div
          role="alert"
          className="flex w-full flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center"
        >
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm font-medium text-white">
            <LocaleWrapper
              item="common.scopeContributionsLoadFailed"
              fallback="Failed to load contributions"
            />
          </p>
          <p className="max-w-md break-words text-sm text-gray-400">
            {getErrorMessage(loadError, "An unexpected error occurred")}
          </p>
        </div>
      ) : (
        <>
          <ScopeContributionsList
            basePath={basePath}
            origin={viewOrigin}
            rows={data.rows}
            hasActiveFilters={hasActiveFilters}
            scopeLabelKey={config.labelKey}
            scopeLabelFallback={config.label}
          />

          {data.totalPages > 0 && data.rows.length > 0 && (
            <ScopeContributionsPagination
              basePath={basePath}
              currentPage={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              limit={data.limit}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ScopeContributionsFeature;

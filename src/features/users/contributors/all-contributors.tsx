"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, UsersRound } from "lucide-react";
import { useGetContributorsQuery } from "@/slice/requestSlice";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import { GoBackButton } from "@/features/shared";
import { CONTRIBUTOR_SORT_DIR } from "../constants";
import { UsersPagination } from "../components";
import type { Contributor } from "../types";
import AllContributorsFilters from "./components/all-contributors-filters";
import AllContributorsTable from "./components/all-contributors-table";
import AllContributorsMobileCards from "./components/all-contributors-mobile-cards";

const PAGE_LIMIT = 10;

const AllContributorsFeature = ({
  initialStatus = "all",
}: {
  initialStatus?: string;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(initialStatus);
  const [scope, setScope] = useState("all");
  const [sortBy, setSortBy] = useState("");

  const { data, isFetching, isError, error, refetch } = useGetContributorsQuery({
    page,
    limit: PAGE_LIMIT,
    status,
    scope,
    sortBy: sortBy || undefined,
    sortDir: sortBy ? CONTRIBUTOR_SORT_DIR[sortBy] : undefined,
  });

  const contributors = data?.data?.items ?? [];
  const total = data?.data?.total ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  const openContributor = (contributor: Contributor) => {
    router.push(`/users/contributors/${contributor.id}?tab=scopes`);
  };

  const resetPage = () => setPage(1);

  return (
    <div className="min-h-screen w-full bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
      <GoBackButton fallbackHref="/users?role=contributor" />

      <header className="mb-6 flex flex-col gap-2">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/5">
            <UsersRound className="h-5 w-5 text-foreground" />
          </div>
          <div className="min-w-0">
            <h1 className="break-words text-xl font-semibold sm:text-2xl">
              {t("common.allApplications", "All Applications")}
            </h1>
            <p className="break-words text-sm text-gray-500">
              {t(
                "common.allApplicationsDesc",
                "Every application by users to become contributors with their review status",
              )}
            </p>
          </div>
        </div>
      </header>

      <AllContributorsFilters
        status={status}
        scope={scope}
        sortBy={sortBy}
        onStatusChange={(value) => {
          setStatus(value);
          resetPage();
        }}
        onScopeChange={(value) => {
          setScope(value);
          resetPage();
        }}
        onSortChange={(value) => {
          setSortBy(value);
          resetPage();
        }}
      />

      {isError ? (
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" />
          <p className="text-sm text-gray-300">
            {getErrorMessage(
              error,
              t("common.errorLoadingContributors", "Failed to load contributors"),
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
      ) : (
        <>
          <AllContributorsTable
            contributors={contributors}
            isFetching={isFetching}
            onOpen={openContributor}
          />
          <AllContributorsMobileCards
            contributors={contributors}
            isFetching={isFetching}
            onOpen={openContributor}
          />

          {data && totalPages > 0 ? (
            <UsersPagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              limit={PAGE_LIMIT}
              handlePrev={() =>
                setPage((current) => Math.max(current - 1, 1))
              }
              handleNext={() =>
                setPage((current) => Math.min(current + 1, totalPages))
              }
              jumpToPage={(next) =>
                setPage(Math.min(Math.max(next, 1), totalPages))
              }
            />
          ) : null}
        </>
      )}
    </div>
  );
};

export default AllContributorsFeature;

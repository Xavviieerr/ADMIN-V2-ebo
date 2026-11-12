import React from "react";
import { redirect } from "next/navigation";
import { LocaleWrapper } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchFolktalesList, fetchFolktalesStats } from "../api/folktales";
import { FolktalesApiError, getFolktalesErrorMessage } from "../api/errors";
import {
  folktalesListHref,
  parseFolktalesListQuery,
} from "../model/list-query";
import type {
  FolktalesPage,
  FolktalesSearchParams,
  FolktalesStats,
} from "../model/types";
import FolktalesStatsCards from "../components/FolktalesStats";
import FolktalesToolbar from "../components/FolktalesToolbar";
import FolktalesTable from "../components/FolktalesTable";
import FolktalesPagination from "../components/FolktalesPagination";

const FolktalesListFeature = async ({
  searchParams,
}: {
  searchParams: FolktalesSearchParams;
}) => {
  const query = parseFolktalesListQuery(searchParams);
  const token = await getServerAccessToken();

  let stats: FolktalesStats | null = null;
  try {
    stats = await fetchFolktalesStats(token);
  } catch {
    stats = null;
  }

  let data: FolktalesPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchFolktalesList(
      {
        page: query.page,
        search: query.search || undefined,
        type: query.type || undefined,
        status: query.status || undefined,
      },
      token,
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("Missing access token")
    ) {
      throw error;
    }
    listError = error;
  }

  if (data && data.totalPages >= 1 && query.page > data.totalPages) {
    redirect(
      folktalesListHref({
        search: query.search,
        type: query.type,
        status: query.status,
        page: data.totalPages,
      }),
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
        <FolktalesStatsCards stats={stats} />
        <FolktalesToolbar />
        <div
          role="alert"
          className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper
              item="folktales.list.loadFailed"
              fallback="Failed to load folktales"
            />
          </p>
          <p className="text-sm text-gray-300">
            {getFolktalesErrorMessage(
              listError,
              "An unexpected error occurred",
            )}
          </p>
          {listError instanceof FolktalesApiError && listError.isValidation && (
            <p className="text-sm text-gray-400">
              <LocaleWrapper
                item="folktales.list.validationHint"
                fallback="Try clearing the active filters above."
              />
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
      <FolktalesStatsCards stats={stats} />
      <FolktalesToolbar />
      <FolktalesTable data={data.items ?? []} />

      {data.totalPages >= 1 && (
        <FolktalesPagination
          currentPage={Number(data.page) || query.page}
          totalPages={Number(data.totalPages)}
          totalItems={Number(data.total)}
          limit={Number(data.limit) || 10}
        />
      )}
    </div>
  );
};

export default FolktalesListFeature;

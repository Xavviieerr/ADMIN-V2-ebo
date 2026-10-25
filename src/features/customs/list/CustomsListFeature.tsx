import React from "react";
import { redirect } from "next/navigation";
import { LocaleWrapper } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchCustomsList, fetchCustomsStats } from "../api/customs";
import { CustomsApiError, getCustomsErrorMessage } from "../api/errors";
import { customsListHref, parseCustomsListQuery } from "../model/list-query";
import type { CustomsPage, CustomsSearchParams, CustomsStats } from "../model/types";
import CustomsStatsCards from "../components/CustomsStats";
import CustomsToolbar from "../components/CustomsToolbar";
import CustomsTable from "../components/CustomsTable";
import CustomsPagination from "../components/CustomsPagination";

const CustomsListFeature = async ({
  searchParams,
}: {
  searchParams: CustomsSearchParams;
}) => {
  const query = parseCustomsListQuery(searchParams);
  const token = await getServerAccessToken();

  let stats: CustomsStats | null = null;
  try {
    stats = await fetchCustomsStats(token);
  } catch {
    stats = null;
  }

  let data: CustomsPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchCustomsList(
      {
        page: query.page,
        search: query.search || undefined,
        category: query.category || undefined,
        subCategory: query.subCategory || undefined,
        status: query.status || undefined,
        createdBy: query.createdBy || undefined,
        sortBy: query.sortBy,
        sortDir: query.sortDir,
      },
      token,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    listError = error;
  }

  if (data && data.totalPages >= 1 && query.page > data.totalPages) {
    redirect(
      customsListHref({
        search: query.search,
        category: query.category,
        subCategory: query.subCategory,
        status: query.status,
        createdBy: query.createdBy,
        sortBy: query.sortBy,
        sortDir: query.sortDir,
        page: data.totalPages,
      }),
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
        <CustomsStatsCards stats={stats} />
        <CustomsToolbar />
        <div
          role="alert"
          className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="customs.list.loadFailed" fallback="Failed to load customs" />
          </p>
          <p className="text-sm text-gray-300">
            {getCustomsErrorMessage(listError, "An unexpected error occurred")}
          </p>
          {listError instanceof CustomsApiError && listError.isValidation && (
            <p className="text-sm text-gray-400">
              <LocaleWrapper
                item="customs.list.validationHint"
                fallback="Try clearing the active filters above."
              />
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
      <CustomsStatsCards stats={stats} />
      <CustomsToolbar />
      <CustomsTable data={data.items ?? []} />

      {data.totalPages >= 1 && (
        <CustomsPagination
          currentPage={Number(data.page) || query.page}
          totalPages={Number(data.totalPages)}
          totalItems={Number(data.total)}
          limit={Number(data.limit) || 10}
        />
      )}
    </div>
  );
};

export default CustomsListFeature;

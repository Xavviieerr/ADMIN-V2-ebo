import React from "react";
import { redirect } from "next/navigation";
import { LocaleWrapper } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchAllClassApplicationsForSearch, fetchClassApplications } from "../api/applications";
import { getClassesErrorMessage } from "../api/errors";
import { CLASSES_LIST_LIMIT } from "../model/constants";
import {
  classesListHref,
  parseClassApplicationsQuery,
} from "../model/list-query";
import { filterClassApplications } from "../model/search";
import type {
  ClassApplicationsPage,
  ClassApplicationsSearchParams,
} from "../model/types";
import ClassesToolbar from "../components/ClassesToolbar";
import ClassesTable from "../components/ClassesTable";
import ClassesPagination from "../components/ClassesPagination";
import ClassesLoadError from "../components/ClassesLoadError";

const ClassesListFeature = async ({
  searchParams,
}: {
  searchParams: ClassApplicationsSearchParams;
}) => {
  const query = parseClassApplicationsQuery(searchParams);
  const token = await getServerAccessToken();

  let data: ClassApplicationsPage | null = null;
  let loadError: unknown = null;
  const status = query.status || undefined;
  try {
    if (query.search) {
      const all = await fetchAllClassApplicationsForSearch(
        { status },
        token,
      );
      const filtered = filterClassApplications(all, query.search);
      const total = filtered.length;
      const totalPages =
        total > 0 ? Math.ceil(total / CLASSES_LIST_LIMIT) : 0;
      const start = (query.page - 1) * CLASSES_LIST_LIMIT;
      data = {
        items: filtered.slice(start, start + CLASSES_LIST_LIMIT),
        total,
        totalPages,
        hasNext: query.page < totalPages,
        hasPrev: query.page > 1,
        page: query.page,
        limit: CLASSES_LIST_LIMIT,
      };
    } else {
      data = await fetchClassApplications(
        {
          page: query.page,
          limit: CLASSES_LIST_LIMIT,
          status,
        },
        token,
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    loadError = error;
  }

  if (data && data.totalPages >= 1 && query.page > data.totalPages) {
    redirect(
      classesListHref({
        status: query.status,
        search: query.search,
        page: data.totalPages,
      }),
    );
  }

  const hasActiveFilter = Boolean(query.status || query.search);

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 pb-20 font-plus-sans text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">
          <LocaleWrapper item="classes.overviewTitle" fallback="Classes" />
        </h1>
        <p className="text-sm text-gray-500">
          <LocaleWrapper
            item="classes.manage"
            fallback="Manage class applications and their status."
          />
        </p>
      </div>

      <ClassesToolbar />

      {!data ? (
        <ClassesLoadError
          message={getClassesErrorMessage(
            loadError,
            "An unexpected error occurred",
          )}
        />
      ) : (
        <>
          <ClassesTable
            initialItems={data.items ?? []}
            hasActiveFilter={hasActiveFilter}
          />
          {data.totalPages >= 1 && (
            <ClassesPagination
              currentPage={Number(data.page) || query.page}
              totalPages={Number(data.totalPages)}
              totalItems={Number(data.total)}
              limit={Number(data.limit) || CLASSES_LIST_LIMIT}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ClassesListFeature;

import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LocaleWrapper, PermissionGate } from "@/features/shared";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import {
  fetchExpressionStats,
  fetchExpressionsPage,
} from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import {
  EXPRESSIONS_LIST_LIMIT,
  EXPRESSIONS_THEMES_PATH,
} from "../model/constants";
import {
  expressionsListHref,
  parseExpressionsListQuery,
} from "../model/list-query";
import type {
  ExpressionStats,
  ExpressionsPage,
  ExpressionsSearchParams,
} from "../model/types";
import ExpressionsToolbar from "../components/ExpressionsToolbar";
import ExpressionsStatsCards from "../components/ExpressionsStatsCards";
import ExpressionAddButton from "../components/ExpressionAddButton";
import ExpressionsTable from "../components/ExpressionsTable";
import ExpressionsPagination from "../components/ExpressionsPagination";
import { ExpressionsLoadError } from "../components/ExpressionBadges";

const ExpressionsListFeature = async ({
  searchParams,
}: {
  searchParams: ExpressionsSearchParams;
}) => {
  const query = parseExpressionsListQuery(searchParams);
  const token = await getServerAccessToken();

  let stats: ExpressionStats | null = null;
  let statsLoadError: string | undefined;
  try {
    stats = await fetchExpressionStats(token);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    statsLoadError = getExpressionsErrorMessage(
      error,
      "Failed to load expression statistics",
    );
  }

  let data: ExpressionsPage | null = null;
  let loadError: unknown = null;
  try {
    data = await fetchExpressionsPage(
      {
        page: query.page,
        limit: EXPRESSIONS_LIST_LIMIT,
        search: query.search || undefined,
        kind: query.kind || undefined,
        status: query.status || undefined,
        language: query.language || undefined,
        theme: query.theme || undefined,
        region: query.region || undefined,
      },
      token,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) {
      throw error;
    }
    loadError = error;
  }

  if (data && data.totalPages >= 1 && query.page > data.totalPages) {
    redirect(expressionsListHref({ ...query, page: data.totalPages }));
  }
  if (data && data.total === 0 && query.page > 1) {
    redirect(expressionsListHref({ ...query, page: 1 }));
  }

  const hasActiveFilter = Boolean(
    query.search ||
      query.kind ||
      query.status ||
      query.language ||
      query.theme ||
      query.region,
  );

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 pb-20 font-plus-sans text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            <LocaleWrapper item="expressions.overviewTitle" fallback="Expressions" />
          </h1>
          <p className="text-sm text-gray-500">
            <LocaleWrapper
              item="expressions.manage"
              fallback="Review and manage proverbs, idioms, sayings, and riddles."
            />
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PermissionGate permission={EXPRESSION_THEME_PERMISSIONS.view}>
            <Link href={EXPRESSIONS_THEMES_PATH} className="secondary-btn">
              <LocaleWrapper
                item="expressions.manageThemes"
                fallback="Expression themes"
              />
            </Link>
          </PermissionGate>
          <ExpressionAddButton />
        </div>
      </div>

      <ExpressionsStatsCards
        stats={stats}
        page="expressions"
        error={statsLoadError}
      />

      <ExpressionsToolbar />

      {!data ? (
        <ExpressionsLoadError
          message={getExpressionsErrorMessage(loadError, "An unexpected error occurred")}
        />
      ) : (
        <>
          <ExpressionsTable items={data.items ?? []} hasActiveFilter={hasActiveFilter} />
          {data.totalPages >= 1 && (
            <ExpressionsPagination
              currentPage={Number(data.page) || query.page}
              totalPages={Number(data.totalPages)}
              totalItems={Number(data.total)}
              limit={Number(data.limit) || EXPRESSIONS_LIST_LIMIT}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ExpressionsListFeature;

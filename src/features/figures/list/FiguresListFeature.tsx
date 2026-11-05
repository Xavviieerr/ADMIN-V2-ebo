import FiguresAnalytics from "./analytics";
import FiguresTable from "./FiguresTable";
import FiguresToolbar from "./FiguresToolbar";
import FiguresPagination from "./FiguresPagination";
import { LocaleWrapper } from "../../shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchFiguresList, fetchFiguresStats } from "../api/figures";
import { getFigureErrorMessage, FigureApiError } from "../api/errors";
import type { FiguresPage, FiguresSearchParams, FigureStats } from "../model/types";
import { figuresListHref, parseFiguresListQuery } from "../model/list-query";
import { redirect } from "next/navigation";

const FiguresListFeature = async ({
  searchParams,
}: {
  searchParams: FiguresSearchParams;
}) => {
  const { search, sortBy, sortDir, occupation, status, createdBy, page: requestedPage } =
    parseFiguresListQuery(searchParams);

  const token = await getServerAccessToken();

  let stats: FigureStats | null = null;
  try {
    stats = await fetchFiguresStats(token);
  } catch {
    stats = null;
  }

  let data: FiguresPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchFiguresList(
      {
        page: requestedPage,
        search,
        sortBy,
        sortDir,
        occupation: occupation || undefined,
        status: status || undefined,
        createdBy: createdBy || undefined,
      },
      token,
    );
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Missing access token")) throw error;
    listError = error;
  }

  if (data && data.totalPages >= 1 && requestedPage > data.totalPages) {
    redirect(
      figuresListHref({
        search,
        occupation,
        status,
        createdBy,
        sortBy,
        sortDir,
        page: data.totalPages,
      }),
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
        <FiguresAnalytics stats={stats} />
        <FiguresToolbar />
        <div
          role="alert"
          className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="figures.list.loadFailed" fallback="Failed to load figures" />
          </p>
          <p className="text-sm text-gray-300">
            {getFigureErrorMessage(listError, "An unexpected error occurred")}
          </p>
          {listError instanceof FigureApiError && listError.isValidation && (
            <p className="text-sm text-gray-400">
              <LocaleWrapper
                item="figures.list.validationHint"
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
      <FiguresAnalytics stats={stats} />

      <FiguresToolbar />

      <FiguresTable data={data.items ?? []} />

      {data.totalPages >= 1 && (
        <FiguresPagination
          currentPage={Number(data.page) || requestedPage}
          totalPages={Number(data.totalPages)}
          totalItems={Number(data.total)}
          limit={Number(data.limit) || 10}
        />
      )}
    </div>
  );
};

export default FiguresListFeature;

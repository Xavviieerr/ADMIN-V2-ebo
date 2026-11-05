import PlacesAnalytics from "./analytics";
import PlacesTable from "./PlacesTable";
import PlacesToolbar from "./PlacesToolbar";
import PlacesPagination from "./PlacesPagination";
import { LocaleWrapper } from "../../shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchPlacesList, fetchPlacesStats } from "../api/places";
import { getPlaceErrorMessage, PlaceApiError } from "../api/errors";
import type { PlacesPage, PlacesSearchParams, PlaceStats } from "../model/types";
import { placesListHref, parsePlacesListQuery } from "../model/list-query";
import { redirect } from "next/navigation";

const PlacesListFeature = async ({
  searchParams,
}: {
  searchParams: PlacesSearchParams;
}) => {
  const {
    search,
    type,
    status,
    createdBy,
    sortBy,
    sortDir,
    page: requestedPage,
  } = parsePlacesListQuery(searchParams);

  const token = await getServerAccessToken();

  // Stats must not take the list down with them.
  let stats: PlaceStats | null = null;
  try {
    stats = await fetchPlacesStats(token);
  } catch {
    stats = null;
  }

  let data: PlacesPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchPlacesList(
      {
        page: requestedPage,
        search,
        sortBy,
        sortDir,
        type: type || undefined,
        status: status || undefined,
        createdBy: createdBy || undefined,
      },
      token,
    );
  } catch (error) {
    // Missing token surfaces as a login redirect signal, not a list error.
    if (error instanceof Error && error.message.startsWith("Missing access token")) throw error;
    listError = error;
  }

  // Clamp stale pages (manual URL, back/forward) back into range instead of
  // rendering impossible states like "Showing 45–52 of 30".
  if (data && data.totalPages >= 1 && requestedPage > data.totalPages) {
    redirect(
      placesListHref({ search, type, status, createdBy, sortBy, sortDir, page: data.totalPages }),
    );
  }

  // The toolbar stays mounted in every state (loading data, empty, error) so
  // filters never disappear.
  if (!data) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
        <PlacesAnalytics stats={stats} />
        <PlacesToolbar />
        <div
          role="alert"
          className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="places.list.loadFailed" fallback="Failed to load places" />
          </p>
          <p className="text-sm text-gray-300">
            {getPlaceErrorMessage(listError, "An unexpected error occurred")}
          </p>
          {listError instanceof PlaceApiError && listError.isValidation && (
            <p className="text-sm text-gray-400">
              <LocaleWrapper
                item="places.list.validationHint"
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
      <PlacesAnalytics stats={stats} />

      <PlacesToolbar />

      <PlacesTable data={data.items ?? []} />

      {data.totalPages >= 1 && (
        <PlacesPagination
          currentPage={Number(data.page) || requestedPage}
          totalPages={Number(data.totalPages)}
          totalItems={Number(data.total)}
          limit={Number(data.limit) || 10}
        />
      )}
    </div>
  );
};

export default PlacesListFeature;

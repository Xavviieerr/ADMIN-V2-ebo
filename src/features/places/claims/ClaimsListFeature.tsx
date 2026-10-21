import React from "react";
import { GoBackButton, LocaleWrapper } from "../../shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchClaims } from "../api/places";
import { getPlaceErrorMessage, PlaceApiError } from "../api/errors";
import type { ClaimsPage } from "../model/types";
import { redirect } from "next/navigation";
import ClaimsToolbar from "./ClaimsToolbar";
import ClaimsTable from "./ClaimsTable";
import ClaimsPagination from "./ClaimsPagination";
import { PLACES_CLAIMS_PATH, PLACES_LIST_PATH } from "../model/routes";

const CLAIMS_PAGE_LIMIT = 10;

// Server feature for the centralized claims queue. Fetches a single page of
// ownership claims from GET /places/claims (omitting `status` returns all
// statuses). Claims carry only `businessProfileId`, so the "Place" column
// falls back to that id unless the backend embeds `place` — no extra requests
// are made to resolve place names.
const ClaimsListFeature = async ({
  searchParams,
}: {
  searchParams: { page?: string; status?: string };
}) => {
  const status = searchParams.status ?? "";
  const safeStatus = ["", "pending", "approved", "rejected"].includes(status) ? status : "";

  const parsed = Number.parseInt(searchParams.page ?? "1", 10);
  const requestedPage = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : 1;

  const token = await getServerAccessToken();

  let data: ClaimsPage | null = null;
  let listError: unknown = null;
  try {
    data = await fetchClaims(
      {
        page: requestedPage,
        limit: CLAIMS_PAGE_LIMIT,
        // Omitting status returns every status from the backend.
        status: safeStatus || undefined,
      },
      token,
    );
  } catch (error) {
    // Missing token surfaces as a login redirect signal, not a list error.
    if (error instanceof Error && error.message.startsWith("Missing access token")) throw error;
    listError = error;
  }

  // Clamp stale pages (manual URL, back/forward) back into range.
  if (data && data.totalPages >= 1 && requestedPage > data.totalPages) {
    const params = new URLSearchParams();
    if (safeStatus) params.set("status", safeStatus);
    params.set("page", String(data.totalPages));
    redirect(`${PLACES_CLAIMS_PATH}?${params.toString()}`);
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 bg-[#18191f] text-white pb-20 font-plus-sans">
      <GoBackButton link={PLACES_LIST_PATH} />

      <div className="flex flex-col gap-2 text-base">
        <h1 className="text-2xl font-semibold">
          <LocaleWrapper item="places.claims.title" fallback="Ownership Claims" />
        </h1>
        <p className="text-sm text-gray-500">
          <LocaleWrapper
            item="places.claims.subtitle"
            fallback="Review and moderate ownership claims for business profiles."
          />
        </p>
      </div>

      {/* The toolbar stays mounted in every state so the filter never disappears. */}
      <ClaimsToolbar />

      {!data ? (
        <div
          role="alert"
          className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="places.claims.loadFailed" fallback="Failed to load claims" />
          </p>
          <p className="text-sm text-gray-300">
            {getPlaceErrorMessage(listError, "An unexpected error occurred")}
          </p>
          {listError instanceof PlaceApiError && listError.isValidation && (
            <p className="text-sm text-gray-400">
              <LocaleWrapper
                item="places.claims.validationHint"
                fallback="Try clearing the active status filter."
              />
            </p>
          )}
        </div>
      ) : (
        <>
          <ClaimsTable data={data.items ?? []} />

          {data.totalPages >= 1 && (
            <ClaimsPagination
              currentPage={Number(data.page) || requestedPage}
              totalPages={Number(data.totalPages)}
              totalItems={Number(data.total)}
              limit={Number(data.limit) || CLAIMS_PAGE_LIMIT}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ClaimsListFeature;

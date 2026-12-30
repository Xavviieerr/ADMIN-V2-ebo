import React from "react";
import { GoBackButton, LocaleWrapper } from "../../shared";
import type { PlaceDetail } from "../model/types";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchSinglePlace } from "../api/places";
import { getPlaceErrorMessage, PlaceApiError } from "../api/errors";
import { notFound } from "next/navigation";
import DetailTabs, { type DetailTab } from "./DetailTabs";
import RelatedSection from "./RelatedSection";
import ReviewsSection from "./ReviewsSection";
import NearbySection from "./NearbySection";
import PlaceHeader from "./PlaceHeader";
import PlaceOverviewTab from "./PlaceOverviewTab";
import { PLACES_LIST_PATH } from "../model/routes";

export type { DetailTab };

const VALID_TABS: DetailTab[] = ["overview", "related", "reviews", "nearby"];

const PlaceDetailFeature = async ({ id, tab }: { id: string; tab?: string }) => {
  if (!id || typeof id !== "string") notFound();

  const activeTab: DetailTab = VALID_TABS.includes(tab as DetailTab)
    ? (tab as DetailTab)
    : "overview";

  const token = await getServerAccessToken();

  let data: PlaceDetail | null = null;
  try {
    data = await fetchSinglePlace(token, id);
  } catch (error) {
    if (error instanceof PlaceApiError && error.isNotFound) notFound();
    if (error instanceof Error && error.message.startsWith("Missing access token")) throw error;
    // Malformed ids can 500 on the backend — present a clean error, not a leak.
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton fallbackHref={PLACES_LIST_PATH} />
        <div
          role="alert"
          className="dark-box px-4 w-full py-10 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="places.detail.loadFailed" fallback="Failed to load place" />
          </p>
          <p className="text-sm text-gray-300">
            {getPlaceErrorMessage(error, "An unexpected error occurred")}
          </p>
        </div>
      </div>
    );
  }

  if (!data) notFound();

  const hasProfile = data.businessProfile != null;

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton fallbackHref={PLACES_LIST_PATH} />

      <div className="dark-box px-4 w-full space-y-6 pb-20">
        <PlaceHeader data={data} />

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-secondary-bg rounded-md w-full gap-3">
            <p className="text-red-400">
              <LocaleWrapper item="places.rejectionHeading" fallback="Reason For Rejection" />
            </p>
            <p className="font-normal">{data.rejectionReason}</p>
          </div>
        )}

        <DetailTabs active={activeTab} placeId={data.id} hasProfile={hasProfile} />

        {activeTab === "overview" && <PlaceOverviewTab data={data} />}

        {activeTab === "related" && (
          <RelatedSection placeId={data.id} initial={data.relatedPlaces ?? []} />
        )}

        {activeTab === "reviews" && (
          <ReviewsSection placeId={data.id} hasProfile={hasProfile} />
        )}

        {activeTab === "nearby" && (
          <NearbySection
            latitude={data.location?.latitude}
            longitude={data.location?.longitude}
            type={data.type}
          />
        )}
      </div>
    </div>
  );
};

export default PlaceDetailFeature;

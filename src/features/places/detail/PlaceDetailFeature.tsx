import React from "react";
import { GoBackButton, LocaleWrapper, StatusCard } from "../../shared";
import { DetailRow, formatCoord, SectionCard } from "../components/section-card";
import type { PlaceDetail } from "../model/types";
import { placeTypeLabel } from "../model/filter-options";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchSinglePlace } from "../api/places";
import { getPlaceErrorMessage, PlaceApiError } from "../api/errors";
import { notFound } from "next/navigation";
import PlaceActions from "./PlaceActions";
import DetailTabs, { type DetailTab } from "./DetailTabs";
import BusinessProfileSection from "./BusinessProfileSection";
import RelatedSection from "./RelatedSection";
import ReviewsSection from "./ReviewsSection";

export type { DetailTab };

const VALID_TABS: DetailTab[] = ["overview", "related", "reviews"];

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
        <GoBackButton link="/guonopedia/places" />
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
  const location = data.location;
  const locationText = [location?.city, location?.state, location?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton link="/guonopedia/places" />

      <div className="dark-box px-4 w-full space-y-6 pb-20">
        {data.coverImage && (
          <div className="relative w-full aspect-[16/6] min-h-44 overflow-hidden rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.coverImage}
              alt={data.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
            />
            <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
              <StatusCard status={data.status} />
              {data.verificationStatus && (
                <VerificationChip status={data.verificationStatus} />
              )}
            </div>
          </div>
        )}

        <div className="flex max-md:flex-col md:items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-gray-400">
              <LocaleWrapper item="places.placeLabel" fallback="Place" />
              {" · "}
              {placeTypeLabel(data.type)}
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold">{data.name}</h1>
            {locationText && <p className="text-sm text-gray-400">{locationText}</p>}
            {!data.coverImage && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusCard status={data.status} />
                {data.verificationStatus && (
                  <VerificationChip status={data.verificationStatus} />
                )}
              </div>
            )}
          </div>

          <PlaceActions status={data.status} placeId={data.id} verificationStatus={data.verificationStatus} />
        </div>

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-secondary-bg rounded-md w-full gap-3">
            <p className="text-red-400">
              <LocaleWrapper item="places.rejectionHeading" fallback="Reason For Rejection" />
            </p>
            <p className="font-normal">{data.rejectionReason}</p>
          </div>
        )}

        <DetailTabs active={activeTab} placeId={data.id} hasProfile={hasProfile} />

        {activeTab === "overview" && (
          <div className="w-full grid md:grid-cols-5 grid-cols-1 gap-6">
            <div className="flex flex-col gap-6 md:col-span-3">
              <SectionCard
                title={<LocaleWrapper item="places.form.descriptionLabel" fallback="Description" />}
              >
                <p className="whitespace-pre-wrap">{data.description || "N/A"}</p>

                {(data.tags ?? []).length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(data.tags ?? []).map((tag) => (
                      <span
                        key={tag}
                        className="px-4 py-1.5 rounded-full text-xs border border-white/15"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {typeof data.viewCount === "number" && (
                  <p className="text-xs text-gray-400">
                    <LocaleWrapper item="places.detail.viewsLabel" fallback="Views" />: {data.viewCount}
                  </p>
                )}
              </SectionCard>

              <SectionCard
                title={<LocaleWrapper item="places.detail.locationTitle" fallback="Location" />}
              >
                {location ? (
                  <>
                    <DetailRow
                      label={<LocaleWrapper item="places.form.addressLabel" fallback="Address" />}
                      value={location.address}
                    />
                    <DetailRow
                      label={<LocaleWrapper item="places.form.cityLabel" fallback="City" />}
                      value={location.city}
                    />
                    <DetailRow
                      label={<LocaleWrapper item="places.form.stateLabel" fallback="State" />}
                      value={location.state}
                    />
                    <DetailRow
                      label={<LocaleWrapper item="places.form.countryLabel" fallback="Country" />}
                      value={location.country}
                    />
                    <DetailRow
                      label={<LocaleWrapper item="places.form.latLabel" fallback="Latitude" />}
                      value={formatCoord(location.latitude)}
                    />
                    <DetailRow
                      label={<LocaleWrapper item="places.form.longLabel" fallback="Longitude" />}
                      value={formatCoord(location.longitude)}
                    />
                  </>
                ) : (
                  <p className="text-sm text-gray-400">
                    <LocaleWrapper item="places.detail.noLocation" fallback="No location information" />
                  </p>
                )}
              </SectionCard>

              <BusinessProfileSection profile={data.businessProfile ?? null} />
            </div>

            <div className="flex flex-col gap-6 md:col-span-2">
              <SectionCard
                title={<LocaleWrapper item="places.detail.imagesTitle" fallback="Images" />}
              >
                {data.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.coverImage}
                    alt={data.name}
                    className="w-full h-60 object-cover rounded-md"
                  />
                ) : (
                  <p className="text-sm text-gray-400">
                    <LocaleWrapper item="places.detail.noImages" fallback="No images" />
                  </p>
                )}
                {(data.images ?? []).length > 0 && (
                  <div className="flex w-full overflow-x-auto gap-2 pb-2 custom-scrollbar">
                    {(data.images ?? []).map((url) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={url}
                        src={url}
                        alt={data.name}
                        className="w-24 h-24 rounded-md object-cover shrink-0"
                      />
                    ))}
                  </div>
                )}
              </SectionCard>

              <div className="bg-secondary-bg p-4 rounded-md text-sm flex flex-col gap-2">
                <DetailRow
                  label={<LocaleWrapper item="common.location" fallback="Location" />}
                  value={locationText || undefined}
                />
                <DetailRow
                  label={<LocaleWrapper item="common.status" fallback="Status" />}
                  value={data.status}
                />
                <DetailRow
                  label={<LocaleWrapper item="places.detail.createdLabel" fallback="Created" />}
                  value={data.createdAt ? new Date(data.createdAt).toLocaleDateString() : undefined}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "related" && (
          <RelatedSection placeId={data.id} initial={data.relatedPlaces ?? []} />
        )}

        {activeTab === "reviews" && (
          <ReviewsSection placeId={data.id} hasProfile={hasProfile} />
        )}
      </div>
    </div>
  );
};

function VerificationChip({ status }: { status: string }) {
  const key =
    status === "community_verified"
      ? "places.verification.communityVerified"
      : status === "guono_verified"
        ? "places.verification.guonoVerified"
        : "places.verification.unverified";
  const fallback = status.replaceAll("_", " ");
  return (
    <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-gray-200 capitalize">
      <LocaleWrapper item={key} fallback={fallback} />
    </span>
  );
}

export default PlaceDetailFeature;

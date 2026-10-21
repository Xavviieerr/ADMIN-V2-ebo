import React from "react";
import { LocaleWrapper } from "../../shared";
import { DetailRow, formatCoord, SectionCard } from "../components/section-card";
import type { PlaceDetail } from "../model/types";
import { formatPlaceLocation } from "../model/format";
import BusinessProfileSection from "./BusinessProfileSection";

/** Overview tab: description, location, images, business profile and meta. */
const PlaceOverviewTab = ({ data }: { data: PlaceDetail }) => {
  const location = data.location;
  const locationText = formatPlaceLocation(location);

  return (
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
  );
};

export default PlaceOverviewTab;

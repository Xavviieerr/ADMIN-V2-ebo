import React from "react";
import { LocaleWrapper, StatusCard } from "../../shared";
import type { PlaceDetail } from "../model/types";
import { formatPlaceLocation } from "../model/format";
import { placeTypeLabel } from "../model/filter-options";
import PlaceActions from "./PlaceActions";
import VerificationChip from "./VerificationChip";

/** Cover image, title block and status badges for a place detail page. */
const PlaceHeader = ({ data }: { data: PlaceDetail }) => {
  const locationText = formatPlaceLocation(data.location);

  return (
    <>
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

        <PlaceActions
          status={data.status}
          placeId={data.id}
          verificationStatus={data.verificationStatus}
        />
      </div>
    </>
  );
};

export default PlaceHeader;

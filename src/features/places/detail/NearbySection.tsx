"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Loader, RefreshCw } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { BUSINESS_CATEGORY_OPTIONS } from "../model/filter-options";
import NearbyCard from "./nearby/NearbyCard";
import {
  NEARBY_ERROR_FALLBACKS,
  NEARBY_RADIUS_OPTIONS,
} from "./nearby/constants";
import { useNearbyPlaces } from "./nearby/useNearbyPlaces";

// Nearby places explorer for ONE place detail page. Every rule below was
// verified against GET /places/nearby:
//   - `type` is REQUIRED: omitting it 500s and an empty/`all` value 400s, so
//     there is no "all types" option. The default is this place's own type.
//   - `category` is OPTIONAL: omitting it means "all categories". It only
//     makes sense for business profiles, so the control is hidden otherwise.
//   - `radius`, `latitude` and `longitude` are required.
//   - The response nests the array at `data.data`.
// Fetching and filter state live in `useNearbyPlaces`; this file only renders.
const NearbySection = ({
  latitude,
  longitude,
  type,
}: {
  /** The selected place's `location.latitude` / `location.longitude`. */
  latitude?: string | number | null;
  longitude?: string | number | null;
  /** The selected place's own type, used as the default search type. */
  type: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    lat,
    long,
    typeOptions,
    typeValue,
    category,
    radius,
    page,
    setPage,
    items,
    total,
    totalPages,
    loading,
    error,
    applyType,
    applyCategory,
    applyRadius,
    retry,
  } = useNearbyPlaces(latitude, longitude, type);

  if (!lat || !long) {
    return (
      <div className="flex flex-col gap-3 bg-secondary-bg p-6 rounded-md w-full">
        <p className="text-sm text-gray-300">
          {t(
            "places.nearby.noCoordinates",
            "This place has no coordinates yet, so nearby places cannot be searched.",
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-col gap-3 bg-gray-txt-100 rounded-md p-4 md:p-6 w-full">
        <p className="text-sm text-gray-300">
          {t("places.nearby.hint", "Places around this location, searched from its coordinates.")}
        </p>

        <div className="grid sm:grid-cols-3 grid-cols-1 gap-4 w-full">
          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="nearby-type">{t("places.nearby.typeLabel", "Type")}</label>
            <select
              id="nearby-type"
              className="input h-12"
              value={typeValue}
              onChange={(event) => applyType(event.target.value)}
            >
              {typeOptions.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="text-white bg-secondary-bg"
                >
                  {t(option.labelKey ?? "", option.label)}
                </option>
              ))}
            </select>
          </div>

          {typeValue === "business" && (
            <div className="flex flex-col gap-2 w-full">
              <label htmlFor="nearby-category">
                {t("places.nearby.categoryLabel", "Category")}
              </label>
              <select
                id="nearby-category"
                className="input h-12"
                value={category}
                onChange={(event) => applyCategory(event.target.value)}
              >
                <option value="" className="text-white bg-secondary-bg">
                  {t("places.nearby.allCategories", "All categories")}
                </option>
                {BUSINESS_CATEGORY_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="text-white bg-secondary-bg"
                  >
                    {t(option.labelKey ?? "", option.label)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-2 w-full">
            <label htmlFor="nearby-radius">{t("places.nearby.radiusLabel", "Radius")}</label>
            <select
              id="nearby-radius"
              className="input h-12"
              value={radius}
              onChange={(event) => applyRadius(event.target.value)}
            >
              {NEARBY_RADIUS_OPTIONS.map((value) => (
                <option key={value} value={value} className="text-white bg-secondary-bg">
                  {value} {t("places.nearby.km", "km")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            {loading ? t("common.loading", "Loading...") : `${total} ${t("places.nearby.results", "results")}`}
          </p>
          <button
            type="button"
            onClick={retry}
            disabled={loading}
            className="secondary-btn flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : undefined} />
            {t("common.retry", "Retry")}
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-2 bg-secondary-bg p-6 rounded-md w-full text-center"
        >
          <p className="font-medium">
            {t(error.key, NEARBY_ERROR_FALLBACKS[error.key] ?? error.key)}
          </p>
          {error.detail && <p className="text-sm text-gray-300">{error.detail}</p>}
        </div>
      ) : loading && items.length === 0 ? (
        <div className="flex justify-center py-12" role="status" aria-live="polite">
          <Loader className="animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">
          {t("places.nearby.empty", "No nearby places found for these filters")}
        </p>
      ) : (
        <div className="grid md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4 w-full">
          {items.map((item, index) => (
            <NearbyCard key={item.id ?? `nearby-${index}`} item={item} />
          ))}
        </div>
      )}

      {!error && totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 w-full">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page <= 1 || loading}
            className="secondary-btn flex items-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            {t("common.previous", "Previous")}
          </button>

          <p className="text-sm text-gray-400">
            {t("places.nearby.page", "Page")} {page} {t("places.nearby.of", "of")} {totalPages}
          </p>

          <button
            type="button"
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            disabled={page >= totalPages || loading}
            className="secondary-btn flex items-center gap-1 disabled:opacity-40"
          >
            {t("common.next", "Next")}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default NearbySection;

"use client";

import { useEffect, useMemo, useState } from "react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import type { NearbyPlace } from "../../model/types";
import { fetchNearbyPlaces } from "../../api/places";
import { PlaceApiError } from "../../api/errors";
import { PLACE_TYPE_OPTIONS } from "../../model/filter-options";
import { NEARBY_PAGE_SIZE, toCoordinate } from "./constants";

type NearbyError = { key: string; detail?: string } | null;

/**
 * Fetch + filter state for the nearby-places explorer.
 *
 * The endpoint currently 500s whenever at least one place matches, so the item
 * shape stays defensive: results are only trusted for `id`/`name` and the
 * array is normalised to `[]` on any non-array payload.
 */
export function useNearbyPlaces(
  latitude: string | number | null | undefined,
  longitude: string | number | null | undefined,
  type: string,
) {
  const lat = toCoordinate(latitude);
  const long = toCoordinate(longitude);

  const typeOptions = useMemo(
    () => PLACE_TYPE_OPTIONS.filter((option) => option.value !== ""),
    [],
  );

  const [typeValue, setTypeValue] = useState(() =>
    typeOptions.some((option) => option.value === type) ? type : "other",
  );
  const [category, setCategory] = useState("");
  const [radius, setRadius] = useState("10");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [items, setItems] = useState<NearbyPlace[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<NearbyError>(null);

  // Category only travels with business searches — sending it for another type
  // silently filters everything out.
  const effectiveCategory = typeValue === "business" ? category : "";

  useEffect(() => {
    if (!lat || !long) return;
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchNearbyPlaces(
      {
        latitude: lat,
        longitude: long,
        type: typeValue,
        radius,
        category: effectiveCategory || undefined,
        page,
        limit: NEARBY_PAGE_SIZE,
      },
      tokenStorage.getAccessToken(),
    )
      .then((result) => {
        if (cancelled) return;
        const list = Array.isArray(result?.data) ? result.data : [];
        setItems(list);
        setTotal(typeof result?.total === "number" ? result.total : list.length);
        setTotalPages(
          typeof result?.totalPages === "number" && result.totalPages > 0 ? result.totalPages : 1,
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        if (err instanceof PlaceApiError && err.status >= 500) {
          setError({ key: "places.nearby.unavailable" });
        } else if (err instanceof PlaceApiError) {
          // 400s are actionable (bad enum/radius), so keep the backend text.
          setError({ key: "places.nearby.failed", detail: err.message });
        } else {
          setError({ key: "places.nearby.failed" });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lat, long, typeValue, radius, effectiveCategory, page, reloadKey]);

  const applyType = (value: string) => {
    setTypeValue(value);
    setPage(1);
  };

  const applyCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const applyRadius = (value: string) => {
    setRadius(value);
    setPage(1);
  };

  return {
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
    retry: () => setReloadKey((key) => key + 1),
  };
}

export type NearbyController = ReturnType<typeof useNearbyPlaces>;

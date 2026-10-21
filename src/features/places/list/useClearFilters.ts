"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { PLACES_LIST_PATH } from "../model/routes";

// Shared empty-state logic for the desktop table and the mobile cards:
// whether any search/filter is active, plus a reset back to page 1.
export function useClearFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const hasActiveFilter =
    (searchParams.get("search") ?? "").trim() !== "" ||
    (searchParams.get("type") ?? "") !== "" ||
    (searchParams.get("status") ?? "") !== "";

  const clearAll = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("type");
    params.delete("status");
    params.set("page", "1");
    router.replace(`${PLACES_LIST_PATH}?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  return { hasActiveFilter, clearAll };
}

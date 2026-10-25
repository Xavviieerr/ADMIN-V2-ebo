"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { CUSTOMS_LIST_PATH } from "../model/constants";

const FILTER_KEYS = ["search", "category", "subCategory", "status"] as const;

export function useClearFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const hasActiveFilter = FILTER_KEYS.some(
    (key) => (searchParams.get(key) ?? "").trim() !== "",
  );

  const clearAll = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((key) => params.delete(key));
    params.set("page", "1");
    router.replace(`${CUSTOMS_LIST_PATH}?${params.toString()}`, { scroll: false });
  }, [router, searchParams]);

  return { hasActiveFilter, clearAll };
}

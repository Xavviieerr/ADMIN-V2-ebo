"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { COMMUNITY_LIST_PATH } from "../model/constants";

/**
 * Shared "clear filters" state for the community list, empty state, and error
 * state. The activity feed page is deliberately preserved.
 */
export function useClearCommunityFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") ?? "pending";
  const hasActiveFilter =
    (searchParams.get("search") ?? "").trim() !== "" ||
    (searchParams.get("reason") ?? "") !== "" ||
    status !== "pending";

  const clearAll = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("search");
    params.delete("reason");
    params.delete("status");
    params.set("page", "1");
    const encoded = params.toString();
    router.replace(
      encoded ? `${COMMUNITY_LIST_PATH}?${encoded}` : COMMUNITY_LIST_PATH,
      { scroll: false },
    );
  }, [router, searchParams]);

  return { hasActiveFilter, clearAll };
}

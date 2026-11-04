"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  COMMUNITY_LIST_PATH,
  COMMUNITY_SEARCH_DEBOUNCE_MS,
} from "../model/constants";
import { readCommunityToolbarFilters } from "../model/list-query";
import type { CommunityToolbarFilters } from "../model/types";

/**
 * URL synchronisation for the community toolbar.
 *
 * Search is debounced; dropdown changes apply immediately. Every write resets
 * the flags page to 1 while preserving the activity-feed page.
 */
export function useCommunityToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initial = readCommunityToolbarFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [status, setStatus] = useState(initial.status);
  const [reason, setReason] = useState(initial.reason);
  const [contentType, setContentType] = useState(initial.contentType);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebounce(
    searchTerm.trim(),
    COMMUNITY_SEARCH_DEBOUNCE_MS,
  );

  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const key = searchParams.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readCommunityToolbarFilters(new URLSearchParams(key));
    setSearchTerm(next.search);
    setStatus(next.status);
    setReason(next.reason);
    setContentType(next.contentType);
  }, [searchParams]);

  const writeUrl = (next: CommunityToolbarFilters) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.status && next.status !== "pending") params.set("status", next.status);
    else params.delete("status");
    if (next.reason) params.set("reason", next.reason);
    else params.delete("reason");
    if (next.contentType && next.contentType !== "post") {
      params.set("contentType", next.contentType);
    } else {
      params.delete("contentType");
    }
    params.set("page", "1");

    appliedKey.current = params.toString();
    startTransition(() => {
      router.replace(`${COMMUNITY_LIST_PATH}?${params.toString()}`, {
        scroll: false,
      });
    });
  };

  const lastPushedSearch = useRef(debouncedValue);
  useEffect(() => {
    if (debouncedValue === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedValue;
    writeUrl({ search: debouncedValue, status, reason, contentType });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const handleDropdownChange = (patch: Partial<CommunityToolbarFilters>) => {
    const next = {
      search: debouncedValue,
      status: patch.status ?? status,
      reason: patch.reason ?? reason,
      contentType: patch.contentType ?? contentType,
    };

    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.reason !== undefined) setReason(patch.reason);
    if (patch.contentType !== undefined) setContentType(patch.contentType);

    writeUrl(next);
  };

  const hasActiveFilter =
    searchTerm.trim() !== "" ||
    status !== "pending" ||
    reason !== "" ||
    contentType !== "post";

  const clearAll = () => {
    setSearchTerm("");
    setStatus("pending");
    setReason("");
    setContentType("post");
    writeUrl({ search: "", status: "pending", reason: "", contentType: "post" });
  };

  return {
    searchTerm,
    setSearchTerm,
    status,
    reason,
    contentType,
    showKeyboard,
    setShowKeyboard,
    isPending,
    hasActiveFilter,
    handleDropdownChange,
    clearAll,
  };
}

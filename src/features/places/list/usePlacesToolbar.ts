"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { readPlacesToolbarFilters } from "../model/list-query";
import { PLACES_LIST_PATH } from "../model/routes";
import { PLACE_SORT_DIR } from "../model/filter-options";
import type { PlacesToolbarFilters } from "../model/types";

/**
 * URL synchronisation for the places toolbar.
 *
 * Search is debounced; dropdown changes apply immediately. Both paths keep the
 * current query string intact and reset `page` to 1. The component keeps only
 * rendering + translated option labels.
 */
export function usePlacesToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initial = readPlacesToolbarFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [type, setType] = useState(initial.type);
  const [status, setStatus] = useState(initial.status);
  const [sortBy, setSortBy] = useState(initial.sortBy);
  const [sortDir, setSortDir] = useState(initial.sortDir);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebounce(searchTerm.trim(), 500);

  // Adopt URL state on browser back/forward. `appliedKey` tracks the query
  // this toolbar last wrote, so its own updates don't echo back.
  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const key = params.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readPlacesToolbarFilters(params);
    setSearchTerm(next.search);
    setType(next.type);
    setStatus(next.status);
    setSortBy(next.sortBy);
    setSortDir(next.sortDir);
  }, [searchParams]);

  const writeUrl = (next: PlacesToolbarFilters) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.type) params.set("type", next.type);
    else params.delete("type");
    if (next.status) params.set("status", next.status);
    else params.delete("status");
    // Sorting is optional: a blank selection sends no sort params so the
    // backend default applies.
    if (next.sortBy) {
      params.set("sortBy", next.sortBy);
      params.set("sortDir", next.sortDir || PLACE_SORT_DIR[next.sortBy] || "ASC");
    } else {
      params.delete("sortBy");
      params.delete("sortDir");
    }
    // Search/filter changes restart at page 1 (avoids stale-page resets).
    params.set("page", "1");
    appliedKey.current = params.toString();
    startTransition(() => {
      router.replace(`${PLACES_LIST_PATH}?${params.toString()}`, { scroll: false });
    });
  };

  // Debounced search → URL (URLSearchParams encodes special chars).
  const lastPushedSearch = useRef(debouncedValue);
  useEffect(() => {
    if (debouncedValue === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedValue;
    writeUrl({ search: debouncedValue, type, status, sortBy, sortDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const handleDropdownChange = (patch: Partial<PlacesToolbarFilters>) => {
    const nextSortBy = patch.sortBy ?? sortBy;
    const nextSortDir =
      patch.sortBy !== undefined
        ? patch.sortBy
          ? PLACE_SORT_DIR[patch.sortBy] ?? "ASC"
          : ""
        : patch.sortDir ?? sortDir;
    const next = {
      search: debouncedValue,
      type: patch.type ?? type,
      status: patch.status ?? status,
      sortBy: nextSortBy,
      sortDir: nextSortDir,
    };
    if (patch.type !== undefined) setType(patch.type);
    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.sortBy !== undefined || patch.sortDir !== undefined) {
      setSortBy(nextSortBy);
      setSortDir(nextSortDir);
    }
    writeUrl(next);
  };

  return {
    searchTerm,
    setSearchTerm,
    type,
    status,
    sortBy,
    sortDir,
    showKeyboard,
    setShowKeyboard,
    isPending,
    handleDropdownChange,
  };
}

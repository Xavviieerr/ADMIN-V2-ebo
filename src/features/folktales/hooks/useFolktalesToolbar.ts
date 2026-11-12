"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { FOLKTALES_LIST_PATH } from "../model/constants";
import { readFolktalesToolbarFilters } from "../model/list-query";
import type { FolktalesToolbarFilters } from "../model/types";

/**
 * URL synchronisation for the folktales toolbar.
 *
 * Search is debounced; dropdown changes apply immediately. Every write resets
 * `page` to 1. The API has no sort parameters, so there is deliberately no
 * sort state here.
 */
export function useFolktalesToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initial = readFolktalesToolbarFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [type, setType] = useState(initial.type);
  const [status, setStatus] = useState(initial.status);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebounce(searchTerm.trim(), 500);

  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const key = searchParams.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readFolktalesToolbarFilters(new URLSearchParams(key));
    setSearchTerm(next.search);
    setType(next.type);
    setStatus(next.status);
  }, [searchParams]);

  const writeUrl = (next: FolktalesToolbarFilters) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.type) params.set("type", next.type);
    else params.delete("type");
    if (next.status) params.set("status", next.status);
    else params.delete("status");
    params.set("page", "1");

    appliedKey.current = params.toString();
    startTransition(() => {
      router.replace(`${FOLKTALES_LIST_PATH}?${params.toString()}`, {
        scroll: false,
      });
    });
  };

  const lastPushedSearch = useRef(debouncedValue);
  useEffect(() => {
    if (debouncedValue === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedValue;
    writeUrl({ search: debouncedValue, type, status });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const handleDropdownChange = (patch: Partial<FolktalesToolbarFilters>) => {
    const next = {
      search: debouncedValue,
      type: patch.type ?? type,
      status: patch.status ?? status,
    };

    if (patch.type !== undefined) setType(patch.type);
    if (patch.status !== undefined) setStatus(patch.status);

    writeUrl(next);
  };

  const hasActiveFilter =
    searchTerm.trim() !== "" || type !== "" || status !== "";

  const clearAll = () => {
    setSearchTerm("");
    setType("");
    setStatus("");
    writeUrl({ search: "", type: "", status: "" });
  };

  return {
    searchTerm,
    setSearchTerm,
    type,
    status,
    showKeyboard,
    setShowKeyboard,
    isPending,
    hasActiveFilter,
    handleDropdownChange,
    clearAll,
  };
}

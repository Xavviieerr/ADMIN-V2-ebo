"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { readFiguresToolbarFilters } from "../model/list-query";
import { FIGURES_LIST_PATH } from "../model/routes";
import type { FiguresToolbarFilters } from "../model/types";

/**
 * URL synchronisation for the figures toolbar.
 *
 * Search is debounced; dropdown changes apply immediately. Both paths keep the
 * current query string intact and reset `page` to 1. The component keeps only
 * rendering + translated option labels.
 */
export function useFiguresToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initial = readFiguresToolbarFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [occupation, setOccupation] = useState(initial.occupation);
  const [status, setStatus] = useState(initial.status);
  const [sortDir, setSortDir] = useState(initial.sortDir);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebounce(searchTerm.trim(), 500);

  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const key = params.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readFiguresToolbarFilters(params);
    setSearchTerm(next.search);
    setOccupation(next.occupation);
    setStatus(next.status);
    setSortDir(next.sortDir);
  }, [searchParams]);

  const writeUrl = (next: FiguresToolbarFilters) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.occupation) params.set("occupation", next.occupation);
    else {
      params.delete("occupation");
      params.delete("category");
    }
    if (next.status) params.set("status", next.status);
    else params.delete("status");
    // Order control sorts by creation date — pin sortBy so the labels
    // (Oldest/Newest first) always match backend behavior.
    params.set("sortBy", "createdAt");
    if (next.sortDir && next.sortDir !== "ASC") params.set("sortDir", next.sortDir);
    else params.delete("sortDir");
    params.set("page", "1");
    appliedKey.current = params.toString();
    startTransition(() => {
      router.replace(`${FIGURES_LIST_PATH}?${params.toString()}`, { scroll: false });
    });
  };

  const lastPushedSearch = useRef(debouncedValue);
  useEffect(() => {
    if (debouncedValue === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedValue;
    writeUrl({ search: debouncedValue, occupation, status, sortDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const handleDropdownChange = (patch: Partial<FiguresToolbarFilters>) => {
    const next = { search: debouncedValue, occupation, status, sortDir, ...patch };
    if (patch.occupation !== undefined) setOccupation(patch.occupation);
    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.sortDir !== undefined) setSortDir(patch.sortDir);
    writeUrl(next);
  };

  return {
    searchTerm,
    setSearchTerm,
    occupation,
    status,
    sortDir,
    showKeyboard,
    setShowKeyboard,
    isPending,
    handleDropdownChange,
  };
}

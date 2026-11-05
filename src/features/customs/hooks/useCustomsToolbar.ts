"use client";

import { useDebounce } from "@/hooks/use-debounce";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { CUSTOMS_LIST_PATH, CUSTOM_SORT_DIR } from "../model/constants";
import { readCustomsToolbarFilters } from "../model/list-query";
import type { CustomsToolbarFilters } from "../model/types";

/**
 * URL synchronisation for the customs toolbar.
 *
 * Search is debounced; dropdown changes apply immediately. Category changes
 * reset the dependent subcategory so the two controls never contradict each
 * other. Every write resets `page` to 1.
 */
export function useCustomsToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initial = readCustomsToolbarFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [category, setCategory] = useState(initial.category);
  const [subCategory, setSubCategory] = useState(initial.subCategory);
  const [status, setStatus] = useState(initial.status);
  const [sortBy, setSortBy] = useState(initial.sortBy);
  const [sortDir, setSortDir] = useState(initial.sortDir);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedValue = useDebounce(searchTerm.trim(), 500);

  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const key = searchParams.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readCustomsToolbarFilters(new URLSearchParams(key));
    setSearchTerm(next.search);
    setCategory(next.category);
    setSubCategory(next.subCategory);
    setStatus(next.status);
    setSortBy(next.sortBy);
    setSortDir(next.sortDir);
  }, [searchParams]);

  const writeUrl = (next: CustomsToolbarFilters) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.category) params.set("category", next.category);
    else params.delete("category");
    if (next.subCategory) params.set("subCategory", next.subCategory);
    else params.delete("subCategory");
    if (next.status) params.set("status", next.status);
    else params.delete("status");
    if (next.sortBy) {
      params.set("sortBy", next.sortBy);
      params.set("sortDir", next.sortDir || CUSTOM_SORT_DIR[next.sortBy] || "ASC");
    } else {
      params.delete("sortBy");
      params.delete("sortDir");
    }
    params.set("page", "1");

    appliedKey.current = params.toString();
    startTransition(() => {
      router.replace(`${CUSTOMS_LIST_PATH}?${params.toString()}`, { scroll: false });
    });
  };

  const lastPushedSearch = useRef(debouncedValue);
  useEffect(() => {
    if (debouncedValue === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedValue;
    writeUrl({ search: debouncedValue, category, subCategory, status, sortBy, sortDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const handleDropdownChange = (patch: Partial<CustomsToolbarFilters>) => {
    const categoryChanged =
      patch.category !== undefined && patch.category !== category;

    let nextSubCategory = subCategory;
    if (patch.subCategory !== undefined) nextSubCategory = patch.subCategory;
    if (categoryChanged) nextSubCategory = "";

    const nextSortBy = patch.sortBy ?? sortBy;
    const nextSortDir =
      patch.sortBy !== undefined
        ? patch.sortBy
          ? CUSTOM_SORT_DIR[patch.sortBy] ?? "ASC"
          : ""
        : patch.sortDir ?? sortDir;

    const next = {
      search: debouncedValue,
      category: patch.category ?? category,
      subCategory: nextSubCategory,
      status: patch.status ?? status,
      sortBy: nextSortBy,
      sortDir: nextSortDir,
    };

    if (patch.category !== undefined) setCategory(patch.category);
    if (patch.subCategory !== undefined || categoryChanged) setSubCategory(nextSubCategory);
    if (patch.status !== undefined) setStatus(patch.status);
    if (patch.sortBy !== undefined || patch.sortDir !== undefined) {
      setSortBy(nextSortBy);
      setSortDir(nextSortDir);
    }

    writeUrl(next);
  };

  const hasActiveFilter =
    searchTerm.trim() !== "" ||
    category !== "" ||
    subCategory !== "" ||
    status !== "";

  const clearAll = () => {
    setSearchTerm("");
    setCategory("");
    setSubCategory("");
    setStatus("");
    writeUrl({
      search: "",
      category: "",
      subCategory: "",
      status: "",
      sortBy,
      sortDir,
    });
  };

  return {
    searchTerm,
    setSearchTerm,
    category,
    subCategory,
    status,
    sortBy,
    sortDir,
    showKeyboard,
    setShowKeyboard,
    isPending,
    hasActiveFilter,
    handleDropdownChange,
    clearAll,
  };
}

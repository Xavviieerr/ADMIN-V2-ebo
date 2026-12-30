"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import VirtualUrhoboKeyboard from "@/components/virtualUrhoboKeyboard";
import { useLocale } from "@/contexts/LocaleContext";
import { useDebounce } from "@/hooks/use-debounce";
import { useTranslation } from "@/hooks/useTranslation";
import { Keyboard, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import FilterDropdown from "./filter-dropdown";
import type {
  ScopeContributionSortOption,
  ScopeContributionStatusOption,
} from "../types";

type ScopeContributionsToolbarProps = {
  basePath: string;
  defaultSort: string;
  scopeLabelKey: string;
  scopeLabelFallback: string;
  statusOptions: ScopeContributionStatusOption[];
  sortOptions: ScopeContributionSortOption[];
};

type FilterState = {
  search: string;
  status: string;
  sort: string;
};

function readFilters(searchParams: URLSearchParams): FilterState {
  return {
    search: searchParams.get("search") ?? "",
    status: searchParams.get("status") ?? "",
    sort: searchParams.get("sort") ?? "",
  };
}

const ScopeContributionsToolbar = ({
  basePath,
  defaultSort,
  scopeLabelKey,
  scopeLabelFallback,
  statusOptions,
  sortOptions,
}: ScopeContributionsToolbarProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const scopeLabel = t(scopeLabelKey, scopeLabelFallback).toLowerCase();
  const searchPlaceholder = t(
    "common.searchContributorScope",
    "Search contributor {scope}...",
  ).replace("{scope}", scopeLabel);

  const initial = readFilters(searchParams);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [status, setStatus] = useState(initial.status);
  const [sort, setSort] = useState(initial.sort || defaultSort);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [isPending, startTransition] = useTransition();
  const debouncedSearch = useDebounce(searchTerm.trim(), 400);

  const tx = (options: Array<{ value: string; labelKey: string; label: string }>) =>
    options.map((item) => ({
      value: item.value,
      label: t(item.labelKey, item.label),
    }));

  const appliedKey = useRef<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    const key = params.toString();
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    const next = readFilters(params);
    setSearchTerm(next.search);
    setStatus(next.status);
    setSort(next.sort || defaultSort);
  }, [defaultSort, searchParams]);

  const writeUrl = (next: FilterState) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search) params.set("search", next.search);
    else params.delete("search");
    if (next.status) params.set("status", next.status);
    else params.delete("status");
    if (next.sort && next.sort !== defaultSort) params.set("sort", next.sort);
    else params.delete("sort");
    params.set("page", "1");
    const query = params.toString();
    appliedKey.current = query;
    startTransition(() => {
      router.replace(`${basePath}${query ? `?${query}` : ""}`, {
        scroll: false,
      });
    });
  };

  const lastPushedSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (debouncedSearch === lastPushedSearch.current) return;
    lastPushedSearch.current = debouncedSearch;
    writeUrl({ search: debouncedSearch, status, sort });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    writeUrl({ search: debouncedSearch, status: value, sort });
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    writeUrl({ search: debouncedSearch, status, sort: value });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatus("");
    setSort(defaultSort);
    setShowKeyboard(false);
    lastPushedSearch.current = "";
    writeUrl({ search: "", status: "", sort: defaultSort });
  };

  const hasFilters = Boolean(
    searchTerm.trim() || status || (sort && sort !== defaultSort),
  );

  const clearLabel = t(
    "common.clearScopeFilters",
    "Clear {scope} search & filters",
  ).replace("{scope}", scopeLabel);

  return (
    <div className="mb-5 mt-10 flex w-full justify-between gap-3 max-md:flex-col max-md:gap-5">
      <div className="relative z-10 w-full flex-1 max-w-100">
        <label htmlFor="scope-contributions-search" className="sr-only">
          {searchPlaceholder}
        </label>
        <input
          id="scope-contributions-search"
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder={searchPlaceholder}
          className="input pl-10 pr-16"
        />

        <svg
          aria-hidden="true"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 sm:h-5 sm:w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeyboard(!showKeyboard)}
            className="h-4 w-4 text-gray-400 transition-colors hover:text-gray-200 sm:h-5 sm:w-5"
            aria-label={t("common.toggleKeyboard", "Toggle keyboard")}
            aria-expanded={showKeyboard}
            title={t("common.virtualKeyboard", "Virtual Keyboard")}
          >
            <Keyboard className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          {searchTerm && !isPending && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="h-4 w-4 text-gray-400 transition-colors hover:text-gray-200 sm:h-5 sm:w-5"
              aria-label={t("common.clearSearch", "Clear search")}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )}
          {isPending && (
            <div role="status" aria-label={t("common.searching", "Searching")}>
              <LoadingSpinner size="sm" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 max-md:flex-col max-md:items-stretch">
        <FilterDropdown
          id="scope-contributions-status-filter"
          prefix={t("common.status", "Status")}
          value={status}
          options={tx(statusOptions)}
          onChange={handleStatusChange}
        />
        <FilterDropdown
          id="scope-contributions-sort-filter"
          prefix={t("common.sortBy", "Sort by")}
          value={sort}
          options={tx(sortOptions)}
          onChange={handleSortChange}
        />
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="secondary-btn flex items-center gap-2 whitespace-nowrap"
          >
            <X className="h-4 w-4" />
            {clearLabel}
          </button>
        )}
      </div>

      {showKeyboard && (
        <VirtualUrhoboKeyboard
          targetInputId="scope-contributions-search"
          onInput={() => {
            const targetInput = document.getElementById(
              "scope-contributions-search",
            ) as HTMLInputElement | null;
            if (targetInput) {
              setSearchTerm(targetInput.value);
            }
          }}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
};

export default ScopeContributionsToolbar;

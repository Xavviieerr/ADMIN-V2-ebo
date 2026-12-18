"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  CLASSES_LIST_PATH,
  CLASS_APPLICATION_STATUSES,
  CLASS_STATUS_LABEL_KEYS,
  isClassApplicationStatus,
  type ClassApplicationStatus,
} from "../model/constants";
import { classesListHref, parseClassApplicationsQuery } from "../model/list-query";

const readFilters = (searchParams: URLSearchParams) => {
  const parsed = parseClassApplicationsQuery({
    page: searchParams.get("page") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });
  return {
    search: parsed.search,
    status: parsed.status,
  };
};

const ClassesToolbar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [isPending, startTransition] = useTransition();
  const urlKey = searchParams.toString();
  const [filters, setFilters] = useState(() =>
    readFilters(new URLSearchParams(urlKey)),
  );

  useEffect(() => {
    setFilters(readFilters(new URLSearchParams(urlKey)));
  }, [urlKey]);

  const pushFilters = (next: {
    search: string;
    status: ClassApplicationStatus | "";
  }) => {
    startTransition(() => {
      router.replace(
        classesListHref({
          search: next.search.trim(),
          status: next.status,
          page: 1,
        }),
        { scroll: false },
      );
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = readFilters(new URLSearchParams(urlKey));
      const search = filters.search.trim();
      if (current.search !== search) {
        pushFilters({ search, status: current.status });
      }
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const updateStatus = (nextStatus: string) => {
    const status: ClassApplicationStatus | "" = isClassApplicationStatus(
      nextStatus,
    )
      ? nextStatus
      : "";
    const next = { ...filters, status };
    setFilters(next);
    pushFilters(next);
  };

  const clearFilters = () => {
    setFilters({ search: "", status: "" });
    startTransition(() => {
      router.replace(CLASSES_LIST_PATH, { scroll: false });
    });
  };

  const hasActiveFilter = Boolean(filters.search.trim() || filters.status);

  return (
    <div className="mt-8 flex flex-col gap-4">
      <div className="relative w-full max-w-xl">
        <label htmlFor="classes-search-input" className="sr-only">
          {t("profile.searchPlaceholder", "Search...")}
        </label>
        <input
          id="classes-search-input"
          type="search"
          value={filters.search}
          onChange={(event) =>
            setFilters((previous) => ({
              ...previous,
              search: event.target.value,
            }))
          }
          placeholder={t("profile.searchPlaceholder", "Search...")}
          className="input pl-10 pr-10"
          disabled={isPending}
        />
        <Search
          aria-hidden="true"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() =>
              setFilters((previous) => ({ ...previous, search: "" }))
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
            aria-label={t("common.clearSearch", "Clear search")}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <label className="flex w-full flex-col gap-2 text-sm sm:w-auto sm:min-w-[220px]">
          <span className="text-xs text-gray-400">
            {t("common.status", "Status")}
          </span>
          <select
            className="input w-full"
            value={filters.status}
            onChange={(event) => updateStatus(event.target.value)}
            aria-label={t("common.status", "Status")}
            disabled={isPending}
          >
            <option value="">
              {t("common.allStatuses", "All Statuses")}
            </option>
            {CLASS_APPLICATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {t(CLASS_STATUS_LABEL_KEYS[item], item)}
              </option>
            ))}
          </select>
        </label>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={clearFilters}
            disabled={isPending}
            className="secondary-btn flex items-center gap-2 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
            {t("common.clearFilters", "Clear search & filters")}
          </button>
        )}
      </div>
    </div>
  );
};

export default ClassesToolbar;

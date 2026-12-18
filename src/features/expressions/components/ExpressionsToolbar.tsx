"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  EXPRESSION_KINDS,
  EXPRESSION_STATUSES,
  EXPRESSIONS_LIST_PATH,
  KIND_LABEL_KEYS,
  STATUS_LABEL_KEYS,
  type ExpressionKind,
  type ExpressionStatus,
} from "../model/constants";
import { parseExpressionsListQuery } from "../model/list-query";
import ExpressionsFilterDropdown, {
  type ExpressionFilterOption,
} from "./ExpressionsFilterDropdown";

type LocalFilters = {
  search: string;
  kind: string;
  status: string;
  language: string;
  theme: string;
  region: string;
};

function readFilters(searchParams: URLSearchParams): LocalFilters {
  const parsed = parseExpressionsListQuery({
    page: searchParams.get("page") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    kind: searchParams.get("kind") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    language: searchParams.get("language") ?? undefined,
    theme: searchParams.get("theme") ?? undefined,
    region: searchParams.get("region") ?? undefined,
  });
  return {
    search: parsed.search,
    kind: parsed.kind,
    status: parsed.status,
    language: parsed.language,
    theme: parsed.theme,
    region: parsed.region,
  };
}

const ExpressionsToolbar = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [isPending, startTransition] = useTransition();
  const [filters, setFilters] = useState<LocalFilters>(() =>
    readFilters(new URLSearchParams(searchParams.toString())),
  );

  const urlKey = searchParams.toString();

  useEffect(() => {
    setFilters(readFilters(new URLSearchParams(urlKey)));
  }, [urlKey]);

  const pushFilters = (next: LocalFilters) => {
    const params = new URLSearchParams();
    const search = next.search.trim();
    if (search) params.set("search", search);
    if (next.kind) params.set("kind", next.kind);
    if (next.status) params.set("status", next.status);
    if (next.language) params.set("language", next.language);
    if (next.theme.trim()) params.set("theme", next.theme.trim());
    if (next.region.trim()) params.set("region", next.region.trim());
    params.set("page", "1");
    startTransition(() => {
      router.replace(`${EXPRESSIONS_LIST_PATH}?${params.toString()}`, {
        scroll: false,
      });
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = readFilters(new URLSearchParams(urlKey));
      const search = filters.search.trim();
      if (current.search !== search) {
        pushFilters(filters);
      }
    }, 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const current = readFilters(new URLSearchParams(urlKey));
  const hasActiveFilter =
    Boolean(current.search) ||
    Boolean(current.kind) ||
    Boolean(current.status) ||
    Boolean(current.language) ||
    Boolean(current.theme) ||
    Boolean(current.region);

  const updateSelect = (patch: Partial<LocalFilters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    pushFilters(next);
  };

  const clearAll = () => {
    const empty: LocalFilters = {
      search: "",
      kind: "",
      status: "",
      language: "",
      theme: "",
      region: "",
    };
    setFilters(empty);
    startTransition(() => {
      router.replace(EXPRESSIONS_LIST_PATH, { scroll: false });
    });
  };

  const kindOptions = useMemo<ExpressionFilterOption[]>(
    () => [
      { label: t("common.all", "All"), value: "" },
      ...EXPRESSION_KINDS.map((kind) => ({
        label: t(KIND_LABEL_KEYS[kind as ExpressionKind], kind),
        value: kind,
      })),
    ],
    [t],
  );

  const statusOptions = useMemo<ExpressionFilterOption[]>(
    () => [
      { label: t("common.all", "All"), value: "" },
      ...EXPRESSION_STATUSES.map((status) => ({
        label: t(STATUS_LABEL_KEYS[status as ExpressionStatus], status),
        value: status,
      })),
    ],
    [t],
  );

  return (
    <div className="mt-8 mb-5 flex w-full flex-col gap-4 lg:flex-row lg:items-start">
      <div className="relative w-full min-w-0 max-w-xl lg:flex-1">
        <label htmlFor="expressions-search-input" className="sr-only">
          {t("expressions.searchPlaceholder", "Search by text or meaning")}
        </label>
        <input
          id="expressions-search-input"
          type="search"
          placeholder={t("expressions.searchPlaceholder", "Search by text or meaning")}
          value={filters.search}
          onChange={(event) =>
            setFilters((previous) => ({ ...previous, search: event.target.value }))
          }
          className="input pl-10 pr-10"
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

      <div className="flex w-full flex-wrap items-start justify-start gap-3 lg:w-auto lg:flex-nowrap lg:shrink-0">
        <ExpressionsFilterDropdown
          id="expressions-kind-filter"
          prefix={t("expressions.fields.kind", "Kind")}
          value={filters.kind}
          options={kindOptions}
          onChange={(value) => updateSelect({ kind: value })}
        />
        <ExpressionsFilterDropdown
          id="expressions-status-filter"
          prefix={t("common.status", "Status")}
          value={filters.status}
          options={statusOptions}
          onChange={(value) => updateSelect({ status: value })}
        />
        {/*
        <ExpressionsFilterDropdown
          id="expressions-language-filter"
          prefix={t("expressions.fields.language", "Language")}
          value={filters.language}
          options={languageOptions}
          onChange={(value) => updateSelect({ language: value })}
        />
        <ExpressionsFilterDropdown
          id="expressions-theme-filter"
          prefix={t("expressions.fields.themes", "Themes")}
          value={filters.theme}
          options={themeOptions}
          onChange={(value) => updateSelect({ theme: value })}
        />
        <ExpressionsFilterDropdown
          id="expressions-region-filter"
          prefix={t("expressions.fields.region", "Region")}
          value={filters.region}
          options={regionOptions}
          onChange={(value) => updateSelect({ region: value })}
        />
        */}
      </div>

      <div className="flex items-center gap-3">
        {isPending && (
          <span className="text-xs text-gray-400">{t("common.loading", "Loading...")}</span>
        )}
        {hasActiveFilter && (
          <button type="button" onClick={clearAll} className="secondary-btn">
            {t("common.clearFilters", "Clear search & filters")}
          </button>
        )}
      </div>
    </div>
  );
};

export default ExpressionsToolbar;

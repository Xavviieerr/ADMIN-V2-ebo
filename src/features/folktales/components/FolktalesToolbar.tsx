"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import VirtualUrhoboKeyboard from "@/components/virtualUrhoboKeyboard";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { Keyboard, X } from "lucide-react";
import React from "react";
import {
  FOLKTALE_STATUS_OPTIONS,
  FOLKTALE_TYPE_OPTIONS,
} from "../model/constants";
import { useFolktalesToolbar } from "../hooks/useFolktalesToolbar";
import FilterDropdown from "./FilterDropdown";

const FolktalesToolbar: React.FC = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const {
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
  } = useFolktalesToolbar();

  const tx = (options: { value: string; label: string; labelKey?: string }[]) =>
    options.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, item.label) : item.label,
    }));

  return (
    <div className="flex gap-4 w-full mt-10 mb-5">
      <div className="relative w-full max-w-xl z-10">
        <label htmlFor="folktales-search-input" className="sr-only">
          {t(
            "folktales.searchPlaceholder",
            "Search folktales by title or summary",
          )}
        </label>
        <input
          id="folktales-search-input"
          type="search"
          placeholder={t(
            "folktales.searchPlaceholder",
            "Search folktales by title or summary…",
          )}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="input pl-10 pr-16"
        />

        <svg
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-gray-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>

        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeyboard(!showKeyboard)}
            className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-200 transition-colors"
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
              className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-200 transition-colors"
              aria-label={t("common.clearSearch", "Clear search")}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          )}
          {isPending && (
            <div
              role="status"
              aria-label={t("common.a11y.searching", "Searching")}
            >
              <LoadingSpinner size="sm" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full">
        <FilterDropdown
          id="folktales-type-filter"
          prefix={t("folktales.filters.type", "Type")}
          value={type}
          options={tx(FOLKTALE_TYPE_OPTIONS)}
          onChange={(value) => handleDropdownChange({ type: value })}
        />
        <FilterDropdown
          id="folktales-status-filter"
          prefix={t("common.status", "Status")}
          value={status}
          options={tx(FOLKTALE_STATUS_OPTIONS)}
          onChange={(value) => handleDropdownChange({ status: value })}
        />

        {hasActiveFilter && (
          <button type="button" onClick={clearAll} className="secondary-btn">
            {t("common.clearFilters", "Clear search & filters")}
          </button>
        )}
      </div>

      {showKeyboard && (
        <VirtualUrhoboKeyboard
          targetInputId="folktales-search-input"
          onInput={() => {
            const target = document.getElementById(
              "folktales-search-input",
            ) as HTMLInputElement | null;
            if (target) setSearchTerm(target.value);
          }}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
};

export default FolktalesToolbar;

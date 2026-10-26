"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import VirtualUrhoboKeyboard from "@/components/virtualUrhoboKeyboard";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { Keyboard, X } from "lucide-react";
import React from "react";
import {
  CUSTOM_CATEGORY_OPTIONS,
  CUSTOM_SORT_BY_OPTIONS,
  CUSTOM_SORT_DIR_OPTIONS,
  CUSTOM_STATUS_FILTER_OPTIONS,
  customSubcategoryOptions,
} from "../model/constants";
import { useCustomsToolbar } from "../hooks/useCustomsToolbar";
import FilterDropdown from "../components/FilterDropdown";

const CustomsToolbar: React.FC = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const {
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
  } = useCustomsToolbar();

  const tx = (options: { value: string; label: string; labelKey?: string }[]) =>
    options.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, item.label) : item.label,
    }));

  return (
    <div className="flex flex-col gap-4 w-full mt-10 mb-5">
      <div className="relative w-full max-w-xl z-10">
        <label htmlFor="customs-search-input" className="sr-only">
          {t("customs.searchPlaceholder", "Search customs...")}
        </label>
        <input
          id="customs-search-input"
          type="search"
          placeholder={t("customs.searchPlaceholder", "Search customs...")}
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
            <div role="status" aria-label={t("common.searching", "Searching")}>
              <LoadingSpinner size="sm" />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full">
        <FilterDropdown
          id="customs-category-filter"
          prefix={t("customs.filters.category", "Category")}
          value={category}
          options={tx(CUSTOM_CATEGORY_OPTIONS)}
          onChange={(value) => handleDropdownChange({ category: value })}
        />
        <FilterDropdown
          id="customs-subcategory-filter"
          prefix={t("customs.filters.subCategory", "Subcategory")}
          value={subCategory}
          options={category ? tx(customSubcategoryOptions(category)) : []}
          disabled={!category}
          disabledPlaceholder={t(
            "customs.validation.categoryRequired",
            "Select a category",
          )}
          onChange={(value) => handleDropdownChange({ subCategory: value })}
        />
        <FilterDropdown
          id="customs-status-filter"
          prefix={t("common.status", "Status")}
          value={status}
          options={tx(CUSTOM_STATUS_FILTER_OPTIONS)}
          onChange={(value) => handleDropdownChange({ status: value })}
        />
        <FilterDropdown
          id="customs-sort-by"
          prefix={t("customs.filters.sortBy", "Sort by")}
          value={sortBy}
          options={tx(CUSTOM_SORT_BY_OPTIONS)}
          onChange={(value) => handleDropdownChange({ sortBy: value })}
        />
        <FilterDropdown
          id="customs-sort-dir"
          prefix={t("customs.filters.sortDir", "Order")}
          value={sortDir}
          options={tx(CUSTOM_SORT_DIR_OPTIONS)}
          onChange={(value) => handleDropdownChange({ sortDir: value })}
        />

        {hasActiveFilter && (
          <button type="button" onClick={clearAll} className="secondary-btn">
            {t("common.clearFilters", "Clear search & filters")}
          </button>
        )}
      </div>

      {showKeyboard && (
        <VirtualUrhoboKeyboard
          targetInputId="customs-search-input"
          onInput={() => {
            const target = document.getElementById(
              "customs-search-input",
            ) as HTMLInputElement | null;
            if (target) setSearchTerm(target.value);
          }}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
};

export default CustomsToolbar;

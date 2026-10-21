"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import VirtualUrhoboKeyboard from "@/components/virtualUrhoboKeyboard";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { Keyboard, X } from "lucide-react";
import React from "react";
import FilterDropdown from "./FilterDropdown";
import { useFiguresToolbar } from "./useFiguresToolbar";
import {
  FIGURE_OCCUPATION_OPTIONS,
  FIGURE_SORT_CREATED_OPTIONS,
  FIGURE_STATUS_OPTIONS,
  figureOccupationDisplay,
  type FilterOption,
} from "../model/filter-options";

const FiguresToolbar: React.FC = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const tx = (options: FilterOption[]) =>
    options.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, item.label) : item.label,
    }));

  const {
    searchTerm,
    setSearchTerm,
    occupation,
    status,
    sortDir,
    showKeyboard,
    setShowKeyboard,
    isPending,
    handleDropdownChange,
  } = useFiguresToolbar();

  return (
    <div className="flex max-md:flex-col max-md:gap-5 gap-3 w-full justify-between mt-10 mb-5">
      <div className="relative flex-1 max-w-100 w-full z-10">
        <label htmlFor="figures-search-input" className="sr-only">
          {t("common.searchFigures", "Search figures")}
        </label>
        <input
          id="figures-search-input"
          type="search"
          placeholder={t("common.searchFigures", "Search figures")}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
          }}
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
              onClick={() => {
                setSearchTerm("");
              }}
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

      <div className="flex flex-wrap max-md:flex-col-reverse max-md:items-stretch items-center gap-4">
        <FilterDropdown
          id="figures-occupation-filter"
          prefix={t("figures.occupationLabel", "Occupation")}
          value={occupation}
          options={[
            { label: t("common.all", "All"), value: "" },
            ...FIGURE_OCCUPATION_OPTIONS.filter((o) => o.value !== "").map((o) => ({
              label: figureOccupationDisplay(o, locale),
              value: o.value,
            })),
          ]}
          onChange={(value) => handleDropdownChange({ occupation: value })}
        />
        <FilterDropdown
          id="figures-status-filter"
          prefix={t("common.status", "Status")}
          value={status}
          options={tx(FIGURE_STATUS_OPTIONS)}
          onChange={(value) => handleDropdownChange({ status: value })}
        />
        <FilterDropdown
          id="figures-sort-dir"
          prefix={t("figures.sortByCreatedAt", "Date created")}
          value={sortDir}
          options={tx(FIGURE_SORT_CREATED_OPTIONS)}
          onChange={(value) => handleDropdownChange({ sortDir: value })}
        />
      </div>

      {showKeyboard && (
        <VirtualUrhoboKeyboard
          targetInputId="figures-search-input"
          onInput={() => {
            const targetInput = document.getElementById(
              "figures-search-input",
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

export default FiguresToolbar;

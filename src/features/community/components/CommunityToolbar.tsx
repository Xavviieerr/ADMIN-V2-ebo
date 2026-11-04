"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import VirtualUrhoboKeyboard from "@/components/virtualUrhoboKeyboard";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { Keyboard, X } from "lucide-react";
import React from "react";
import {
  COMMUNITY_CONTENT_TYPE_OPTIONS,
  COMMUNITY_REASON_OPTIONS,
  COMMUNITY_STATUS_OPTIONS,
} from "../model/constants";
import { useCommunityToolbar } from "../hooks/useCommunityToolbar";
import FilterDropdown from "./FilterDropdown";

const CommunityToolbar: React.FC = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const {
    searchTerm,
    setSearchTerm,
    status,
    reason,
    contentType,
    showKeyboard,
    setShowKeyboard,
    isPending,
    hasActiveFilter,
    handleDropdownChange,
    clearAll,
  } = useCommunityToolbar();

  const tx = (options: { value: string; label: string; labelKey?: string }[]) =>
    options.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, item.label) : item.label,
    }));

  return (
    <div className="flex w-full shrink-0 flex-col gap-3">
      <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative z-10 w-full min-w-0 xl:max-w-[300px] xl:flex-1">
          <label htmlFor="community-search-input" className="sr-only">
            {t("community.filters.searchLabel", "Search flagged content")}
          </label>
          <input
            id="community-search-input"
            type="search"
            placeholder={t(
              "community.filters.searchPlaceholder",
              "Search by post title, content, or author",
            )}
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="input w-full pl-10 pr-16"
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

        <div className="flex w-full flex-wrap items-center gap-3 xl:w-auto xl:flex-nowrap">
          <FilterDropdown
            id="community-content-type-filter"
            prefix={t("common.contentType", "Content type")}
            value={contentType}
            options={tx(COMMUNITY_CONTENT_TYPE_OPTIONS)}
            onChange={(value) => handleDropdownChange({ contentType: value })}
          />
          <FilterDropdown
            id="community-status-filter"
            prefix={t("common.status", "Status")}
            value={status}
            options={tx(COMMUNITY_STATUS_OPTIONS)}
            onChange={(value) => handleDropdownChange({ status: value })}
          />
          <FilterDropdown
            id="community-reason-filter"
            prefix={t("common.reason", "Reason")}
            value={reason}
            options={tx(COMMUNITY_REASON_OPTIONS)}
            onChange={(value) => handleDropdownChange({ reason: value })}
          />

          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearAll}
              className="secondary-btn shrink-0 px-3 text-xs"
              aria-label={t("common.clearFilters", "Clear search & filters")}
              title={t("common.clearFilters", "Clear search & filters")}
            >
              {t("community.filters.clear", "Clear")}
            </button>
          )}
        </div>
      </div>

      {showKeyboard && (
        <VirtualUrhoboKeyboard
          targetInputId="community-search-input"
          onInput={() => {
            const target = document.getElementById(
              "community-search-input",
            ) as HTMLInputElement | null;
            if (target) setSearchTerm(target.value);
          }}
          onClose={() => setShowKeyboard(false)}
        />
      )}
    </div>
  );
};

export default CommunityToolbar;

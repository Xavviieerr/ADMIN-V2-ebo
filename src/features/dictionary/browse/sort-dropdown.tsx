"use client";

import { ChevronDown } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { DICTIONARY_SORT_DIR, DICTIONARY_SORT_OPTIONS } from "./constants";

const SortDropdown = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeSortBy = searchParams.get("sortBy") ?? "";
  const activeSortDir =
    searchParams.get("sortDir") ??
    DICTIONARY_SORT_DIR[activeSortBy] ??
    "";
  const activeOption =
    DICTIONARY_SORT_OPTIONS.find(
      (option) =>
        option.value === activeSortBy &&
        (DICTIONARY_SORT_DIR[option.value] ?? "") === activeSortDir,
    ) ?? DICTIONARY_SORT_OPTIONS[0];

  const [showOptions, setShowOptions] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showOptions) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showOptions]);

  const handleSort = (sortBy: string) => {
    setShowOptions(false);

    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.delete("page");
    if (sortBy) {
      currentParams.set("sortBy", sortBy);
      currentParams.set("sortDir", DICTIONARY_SORT_DIR[sortBy] ?? "ASC");
    } else {
      currentParams.delete("sortBy");
      currentParams.delete("sortDir");
    }

    const newPath = `/guonopedia/dictionary?${currentParams.toString()}`;
    router.replace(newPath);
  };

  const isActive = (sortBy: string) => activeSortBy === sortBy;

  return (
    <div className="flex items-center text-sm shrink-0">
      <div
        ref={dropdownRef}
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={showOptions}
        aria-label={t("common.dictionary.sortWords", "Sort words")}
        onClick={() => setShowOptions(!showOptions)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowOptions(!showOptions);
          }
          if (e.key === "Escape") {
            setShowOptions(false);
          }
        }}
        className="flex items-center justify-between gap-2 md:gap-4 min-w-0 md:min-w-30 relative whitespace-nowrap bg-gray-txt-100 focus:ring-1 ring-foreground-50 px-3 md:px-5 py-3 rounded-lg outline-none cursor-pointer"
      >
        <p>
          <span className="text-gray-400 mr-2">
            {t("common.dictionary.sort", "Sort")}:
          </span>
          {t(activeOption.labelKey, activeOption.label)}
        </p>
        <ChevronDown
          className={`h-4 w-4 sm:h-5 sm:w-5 transition-transform ${showOptions ? "rotate-180" : ""}`}
        />

        {showOptions && (
          <div
            role="listbox"
            aria-label={t("common.dictionary.sortOptions", "Sort options")}
            className="absolute top-full left-0 max-sm:left-auto max-sm:right-0 mt-2 flex w-full min-w-52 flex-col max-h-72 overflow-y-auto custom-scrollbar z-50 transition-all ease-in-out bg-secondary-bg rounded-lg shadow-lg"
          >
            {DICTIONARY_SORT_OPTIONS.map((item) => (
              <button
                key={item.value}
                role="option"
                aria-selected={isActive(item.value)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSort(item.value);
                }}
                className={`w-full text-left px-5 py-3 hover:bg-gray-txt-100 cursor-pointer ${isActive(item.value) ? "text-foreground-50 font-medium" : ""}`}
              >
                {t(item.labelKey, item.label)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SortDropdown;

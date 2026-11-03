"use client";

import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FilterOption } from "../model/constants";

function selectedLabel(options: FilterOption[], value: string, fallback: string): string {
  return options.find((item) => item.value === value)?.label ?? fallback;
}

function FilterDropdown({
  id,
  prefix,
  value,
  options,
  onChange,
  disabled = false,
  disabledPlaceholder,
}: {
  id: string;
  prefix: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  disabledPlaceholder?: string;
}) {
  const [showOptions, setShowOptions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  useEffect(() => {
    if (disabled) setShowOptions(false);
  }, [disabled]);

  useEffect(() => {
    if (!showOptions) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showOptions]);

  const label = disabled
    ? disabledPlaceholder ?? t("common.all", "All")
    : selectedLabel(options, value, t("common.all", "All"));

  return (
    <div
      ref={containerRef}
      id={id}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-haspopup={disabled ? undefined : "listbox"}
      aria-expanded={disabled ? undefined : showOptions}
      aria-disabled={disabled || undefined}
      aria-label={`${prefix} filter`}
      onClick={() => {
        if (!disabled) setShowOptions(!showOptions);
      }}
      onKeyDown={(event) => {
        if (disabled) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setShowOptions(!showOptions);
        } else if (event.key === "Escape") {
          setShowOptions(false);
        }
      }}
      className={`group relative flex min-w-30 cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/5 bg-gray-txt-100 px-3 py-3 outline-none transition-colors hover:bg-gray-txt-100/80 focus:ring-1 focus:ring-foreground-50 focus-visible:border-white/20 ${
        disabled ? "cursor-not-allowed opacity-60" : ""
      }`}
    >
      <p className="whitespace-nowrap">
        {prefix}: <span className="text-foreground-50">{label}</span>
      </p>
      <ChevronDown
        className={`h-4 w-4 shrink-0 transition-transform sm:h-5 sm:w-5 ${
          showOptions ? "rotate-180" : ""
        }`}
        aria-hidden="true"
      />

      {showOptions && !disabled && (
        <div
          role="listbox"
          aria-label={`${prefix} options`}
          className="absolute left-0 top-full z-20 mt-2 max-h-60 w-full min-w-44 overflow-y-auto rounded-lg border border-white/10 bg-secondary-bg py-1 shadow-xl shadow-black/40 custom-scrollbar"
        >
          {options.map((item) => {
            const isActive = item.value === value;
            return (
              <button
                key={item.value || "all"}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={(event) => {
                  event.stopPropagation();
                  onChange(item.value);
                  setShowOptions(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-2 px-5 py-2.5 text-left text-sm transition-colors ${
                  isActive
                    ? "bg-white/[0.05] font-medium text-foreground-50"
                    : "text-gray-200 hover:bg-gray-txt-100"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive ? "bg-foreground-50" : "bg-transparent"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;

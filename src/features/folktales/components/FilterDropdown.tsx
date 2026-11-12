"use client";

import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FilterOption } from "../model/constants";

function selectedLabel(
  options: FilterOption[],
  value: string,
  fallback: string,
): string {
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
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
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
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setShowOptions(!showOptions);
        } else if (e.key === "Escape") {
          setShowOptions(false);
        }
      }}
      className={`group flex items-center justify-between gap-4 min-w-30 relative bg-gray-txt-100 px-5 py-3 rounded-lg outline-none border border-white/5 transition-colors ${
        disabled
          ? "opacity-60 cursor-not-allowed"
          : "hover:bg-gray-txt-100/80 focus:ring-1 ring-foreground-50 cursor-pointer focus-visible:border-white/20"
      }`}
    >
      <p className="whitespace-nowrap">
        {prefix}: <span className="text-foreground-50">{label}</span>
      </p>
      <ChevronDown
        className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 transition-transform ${
          showOptions ? "rotate-180" : ""
        }`}
        aria-hidden="true"
      />

      {showOptions && !disabled && (
        <div
          role="listbox"
          aria-label={`${prefix} options`}
          className="absolute top-full left-0 mt-2 w-full min-w-44 max-h-72 overflow-y-auto custom-scrollbar z-20 rounded-lg border border-white/10 bg-secondary-bg shadow-xl shadow-black/40 py-1"
        >
          {options.map((item) => {
            const isActive = item.value === value;
            return (
              <button
                key={item.value || "all"}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(item.value);
                  setShowOptions(false);
                }}
                className={`flex w-full items-center gap-2 px-5 py-2.5 text-left text-sm cursor-pointer transition-colors ${
                  isActive
                    ? "text-foreground-50 font-medium bg-white/[0.05]"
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

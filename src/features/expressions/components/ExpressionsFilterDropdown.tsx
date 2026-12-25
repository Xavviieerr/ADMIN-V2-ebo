"use client";

import { ChevronDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

export type ExpressionFilterOption = {
  label: string;
  value: string;
};

function selectedLabel(
  options: ExpressionFilterOption[],
  value: string,
  fallback: string,
): string {
  return options.find((item) => item.value === value)?.label ?? fallback;
}

// Same accessible dropdown pattern as the names list filter.
function ExpressionsFilterDropdown({
  id,
  prefix,
  value,
  options,
  onChange,
}: {
  id: string;
  prefix: string;
  value: string;
  options: ExpressionFilterOption[];
  onChange: (value: string) => void;
}) {
  const [showOptions, setShowOptions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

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

  return (
    <div
      ref={containerRef}
      id={id}
      role="button"
      tabIndex={0}
      aria-haspopup="listbox"
      aria-expanded={showOptions}
      aria-label={`${prefix} filter`}
      onClick={() => setShowOptions((previous) => !previous)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setShowOptions((previous) => !previous);
        } else if (event.key === "Escape") {
          setShowOptions(false);
        }
      }}
      className="relative flex h-9 w-full max-w-64 cursor-pointer items-center justify-between gap-2 rounded-lg bg-gray-txt-100 px-3 text-sm outline-none ring-foreground-50 focus:ring-1"
    >
      <p className="min-w-0 truncate">
        <span className="text-gray-400 mr-2">{prefix}:</span>
        {selectedLabel(options, value, t("common.all", "All"))}
      </p>
      <ChevronDown className="h-4 w-4 shrink-0" />

      {showOptions && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute top-full left-0 mt-2 w-full max-h-60 overflow-y-auto custom-scrollbar bg-secondary-bg rounded-lg shadow-lg z-30"
        >
          {options.map((item) => (
            <button
              key={item.value || "all"}
              type="button"
              role="option"
              aria-selected={item.value === value}
              onClick={(event) => {
                event.stopPropagation();
                onChange(item.value);
                setShowOptions(false);
              }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-txt-100 cursor-pointer first:rounded-t-lg last:rounded-b-lg"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ExpressionsFilterDropdown;

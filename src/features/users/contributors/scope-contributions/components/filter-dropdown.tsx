"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type ScopeFilterOption = {
  value: string;
  label: string;
};

// Same accessible dropdown pattern used by the other admin list toolbars.
function FilterDropdown({
  id,
  prefix,
  value,
  options,
  onChange,
}: {
  id: string;
  prefix: string;
  value: string;
  options: ScopeFilterOption[];
  onChange: (value: string) => void;
}) {
  const [showOptions, setShowOptions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const selectedLabel =
    options.find((item) => item.value === value)?.label ?? options[0]?.label ?? "";

  return (
    <div
      ref={containerRef}
      id={id}
      role="button"
      tabIndex={0}
      aria-haspopup="listbox"
      aria-expanded={showOptions}
      aria-label={`${prefix} filter`}
      onClick={() => setShowOptions(!showOptions)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setShowOptions(!showOptions);
        } else if (e.key === "Escape") {
          setShowOptions(false);
        }
      }}
      className="relative flex h-9 min-w-30 cursor-pointer items-center justify-between gap-2 rounded-lg bg-gray-txt-100 px-3 text-sm outline-none ring-foreground-50 focus:ring-1"
    >
      <p className="whitespace-nowrap">
        {prefix}: {selectedLabel}
      </p>
      <ChevronDown
        className={`h-4 w-4 shrink-0 transition-transform ${
          showOptions ? "rotate-180" : ""
        }`}
      />

      {showOptions && (
        <div
          role="listbox"
          aria-label={`${prefix} options`}
          className="absolute left-0 top-full z-50 mt-2 flex max-h-60 w-full min-w-44 flex-col overflow-y-auto rounded-lg bg-secondary-bg shadow-lg transition-all ease-in-out custom-scrollbar"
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
                className={`w-full cursor-pointer px-3 py-2 text-left text-sm ${
                  isActive
                    ? "font-medium text-foreground-50"
                    : "hover:bg-gray-txt-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FilterDropdown;

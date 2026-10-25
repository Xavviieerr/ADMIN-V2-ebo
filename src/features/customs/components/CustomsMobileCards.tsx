"use client";

import React from "react";
import Link from "next/link";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomListItem } from "../model/types";
import { customCategoryOption, customDetailHref } from "../model/constants";
import { formatDate } from "../model/format";
import { useClearFilters } from "../list/useClearFilters";

const CustomsMobileCards: React.FC<{ items: CustomListItem[] }> = ({ items }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasActiveFilter, clearAll } = useClearFilters();

  const categoryLabel = (value: string | null) => {
    const option = customCategoryOption(value);
    return option && option.value
      ? t(option.labelKey, option.label)
      : t("customs.detail.notSpecified", "Not specified");
  };

  return (
    <>
      {items.length === 0 && (
        <div className="lg:hidden text-center w-full mt-10 pb-6 flex flex-col items-center gap-3">
          <p>
            {hasActiveFilter
              ? t("customs.list.emptyFiltered", "No customs match your search")
              : t("customs.list.empty", "No customs found")}
          </p>
          {hasActiveFilter && (
            <button type="button" onClick={clearAll} className="secondary-btn">
              {t("common.clearFilters", "Clear search & filters")}
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={customDetailHref(item.id)}
            className="lg:hidden bg-[#1E1E1E] rounded-lg border border-white/10 p-4 space-y-3 hover:bg-[#2a2a2a]/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-medium text-white truncate">
                  {item.title}
                </h3>
                {item.localTitle && (
                  <p className="text-xs text-gray-400 truncate">{item.localTitle}</p>
                )}
                <p className="text-xs sm:text-sm text-gray-300 mt-1">
                  {categoryLabel(item.category)}
                  {item.subCategory ? ` · ${item.subCategory}` : ""}
                </p>
              </div>
              <StatusCard status={item.status} />
            </div>

            {item.shortDescription && (
              <p className="text-xs sm:text-sm text-gray-300 line-clamp-2">
                {item.shortDescription}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs text-gray-400">
              <span>
                {t("customs.table.updated", "Last updated")}:{" "}
                {formatDate(item.updatedAt)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
};

export default CustomsMobileCards;

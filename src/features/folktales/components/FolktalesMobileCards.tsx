"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleListItem } from "../model/types";
import { folktaleDetailHref, folktaleTypeOption } from "../model/constants";
import { formatDate, formatNumber, formatReadingTime } from "../model/format";
import { useClearFilters } from "../list/useClearFilters";
import FolktaleStatusBadge from "./FolktaleStatusBadge";

const FolktalesMobileCards: React.FC<{ items: FolktaleListItem[] }> = ({
  items,
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasActiveFilter, clearAll } = useClearFilters();

  const typeLabel = (value: string | null) => {
    const option = folktaleTypeOption(value);
    return option && option.value
      ? t(option.labelKey ?? "", option.label)
      : t("folktales.detail.notSpecified", "Not specified");
  };

  return (
    <>
      {items.length === 0 && (
        <div className="lg:hidden text-center w-full mt-10 pb-6 flex flex-col items-center gap-3">
          <p>
            {hasActiveFilter
              ? t("folktales.list.emptyFiltered", "No folktales match your search")
              : t("folktales.list.empty", "No folktales found")}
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
            href={folktaleDetailHref(item.id)}
            className="lg:hidden bg-[#1E1E1E] rounded-lg border border-white/10 p-4 space-y-3 hover:bg-[#2a2a2a]/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-medium text-white truncate">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 mt-1">
                  {typeLabel(item.type)}
                </p>
              </div>
              <FolktaleStatusBadge status={item.status} />
            </div>

            {item.summary && (
              <p className="text-xs sm:text-sm text-gray-300 line-clamp-2">
                {item.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs text-gray-400">
              <span>
                {t("folktales.table.readingTime", "Reading time")}:{" "}
                {formatReadingTime(item.readingTimeMinutes)}
              </span>
              <span>
                {t("folktales.table.views", "Views")}:{" "}
                {formatNumber(item.viewCount)}
              </span>
              <span>
                {t("folktales.table.created", "Created")}:{" "}
                {formatDate(item.createdAt)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
};

export default FolktalesMobileCards;

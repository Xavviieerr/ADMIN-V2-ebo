"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleListItem } from "../model/types";
import { folktaleDetailHref, folktaleTypeOption } from "../model/constants";
import { formatDate, formatNumber, formatReadingTime } from "../model/format";
import { useClearFilters } from "../list/useClearFilters";
import FolktalesMobileCards from "./FolktalesMobileCards";
import FolktaleStatusBadge from "./FolktaleStatusBadge";

const FolktalesTable: React.FC<{ data: FolktaleListItem[] }> = ({ data }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasActiveFilter, clearAll } = useClearFilters();

  const items = data ?? [];

  const typeLabel = (value: string | null) => {
    const option = folktaleTypeOption(value);
    return option && option.value
      ? t(option.labelKey ?? "", option.label)
      : t("folktales.detail.notSpecified", "Not specified");
  };

  const openDetail = (id: string) => router.push(folktaleDetailHref(id));

  return (
    <>
      <div className="hidden lg:block bg-[#1E1E1E] rounded overflow-hidden w-full">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[820px]">
            <thead className="bg-gray-txt-100 border-b border-white/10 text-sm sm:text-base font-medium">
              <tr>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("folktales.table.title", "Title")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("folktales.table.type", "Type")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("folktales.table.readingTime", "Reading time")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("folktales.table.views", "Views")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("folktales.table.created", "Created")}
                </th>
                <th scope="col" className="p-5 text-right font-medium text-white">
                  {t("common.status", "Status")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {items.length > 0 ? (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => openDetail(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openDetail(item.id);
                      }
                    }}
                    tabIndex={0}
                    role="link"
                    aria-label={t(
                      "folktales.table.viewDetails",
                      "View details for {name}",
                    ).replace("{name}", item.title)}
                    className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  >
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-white font-medium max-w-[24rem]">
                      <div className="flex flex-col">
                        <span className="truncate">{item.title}</span>
                        {item.summary && (
                          <span className="text-xs text-gray-400 font-normal line-clamp-1">
                            {item.summary}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {typeLabel(item.type)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {formatReadingTime(item.readingTimeMinutes)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {formatNumber(item.viewCount)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-right font-medium">
                      <FolktaleStatusBadge status={item.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 xl:px-6 py-10 text-center text-sm text-gray-300"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <p>
                        {hasActiveFilter
                          ? t(
                              "folktales.list.emptyFiltered",
                              "No folktales match your search",
                            )
                          : t("folktales.list.empty", "No folktales found")}
                      </p>
                      {hasActiveFilter && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            clearAll();
                          }}
                          className="secondary-btn"
                        >
                          {t("common.clearFilters", "Clear search & filters")}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <FolktalesMobileCards items={items} />
    </>
  );
};

export default FolktalesTable;

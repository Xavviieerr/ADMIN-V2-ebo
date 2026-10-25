"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomListItem } from "../model/types";
import { customCategoryOption, customDetailHref } from "../model/constants";
import { formatDate } from "../model/format";
import { useClearFilters } from "../list/useClearFilters";
import CustomsMobileCards from "../components/CustomsMobileCards";

const CustomsTable: React.FC<{ data: CustomListItem[] }> = ({ data }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasActiveFilter, clearAll } = useClearFilters();

  const items = data ?? [];

  const categoryLabel = (value: string | null) => {
    const option = customCategoryOption(value);
    return option && option.value
      ? t(option.labelKey, option.label)
      : t("customs.detail.notSpecified", "Not specified");
  };

  const openDetail = (id: string) => router.push(customDetailHref(id));

  return (
    <>
      <div className="hidden lg:block bg-[#1E1E1E] rounded overflow-hidden w-full">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[720px]">
            <thead className="bg-gray-txt-100 border-b border-white/10 text-sm sm:text-base font-medium">
              <tr>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("customs.table.title", "Title")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("customs.table.category", "Category")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("customs.table.subCategory", "Subcategory")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("customs.table.updated", "Last updated")}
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
                      "customs.table.viewDetails",
                      "View details for {name}",
                    ).replace("{name}", item.title)}
                    className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  >
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-white font-medium">
                      <div className="flex flex-col">
                        <span>{item.title}</span>
                        {item.localTitle && (
                          <span className="text-xs text-gray-400 font-normal">
                            {item.localTitle}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {categoryLabel(item.category)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {item.subCategory || "—"}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {formatDate(item.updatedAt)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-right font-medium">
                      <StatusCard status={item.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 xl:px-6 py-10 text-center text-sm text-gray-300"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <p>
                        {hasActiveFilter
                          ? t(
                              "customs.list.emptyFiltered",
                              "No customs match your search",
                            )
                          : t("customs.list.empty", "No customs found")}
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

      <CustomsMobileCards items={items} />
    </>
  );
};

export default CustomsTable;

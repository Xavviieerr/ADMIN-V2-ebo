"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ExpressionListItem } from "../model/types";
import { EXPRESSIONS_LIST_PATH, expressionDetailHref } from "../model/constants";
import { ExpressionKindBadge, ExpressionStatusBadge } from "../components/ExpressionBadges";

const ExpressionsTable = ({
  items,
  hasActiveFilter,
}: {
  items: ExpressionListItem[];
  hasActiveFilter: boolean;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      <div className="hidden lg:block bg-[#1E1E1E] rounded overflow-hidden w-full">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[760px]">
            <thead className="bg-gray-txt-100 border-b border-white/10 text-sm font-medium">
              <tr>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("expressions.fields.expression", "Expression")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("expressions.fields.kind", "Kind")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("common.status", "Status")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("expressions.fields.region", "Region")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("expressions.fields.themes", "Themes")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => router.push(expressionDetailHref(item.id))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(expressionDetailHref(item.id));
                    }
                  }}
                  tabIndex={0}
                  role="link"
                  aria-label={t(
                    "expressions.table.viewDetails",
                    "View details for {text}",
                  ).replace("{text}", item.text)}
                  className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                >
                  <td className="px-4 xl:px-6 py-4 text-sm text-white font-medium max-w-md">
                    <div className="flex flex-col gap-1">
                      <span className="line-clamp-2">{item.text}</span>
                      {item.meaning && (
                        <span className="text-xs text-gray-400 line-clamp-2 font-normal">
                          {item.meaning}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-sm text-gray-300">
                    <ExpressionKindBadge kind={item.kind} />
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-sm">
                    <ExpressionStatusBadge status={item.status} />
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-sm text-gray-300">
                    {item.region || "—"}
                  </td>
                  <td className="px-4 xl:px-6 py-4 text-sm text-gray-300">
                    {(item.themes ?? []).length > 0
                      ? (item.themes ?? [])
                          .map((theme) => theme.name || theme.slug)
                          .join(", ")
                      : "—"}
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-300">
                    <EmptyExpressions hasActiveFilter={hasActiveFilter} />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:hidden">
        {items.length === 0 && (
          <div className="text-center w-full py-8 flex flex-col items-center gap-3">
            <EmptyExpressions hasActiveFilter={hasActiveFilter} />
          </div>
        )}
        {items.map((item) => (
          <Link
            key={item.id}
            href={expressionDetailHref(item.id)}
            className="bg-[#1E1E1E] rounded-lg border border-white/10 p-4 space-y-3 hover:bg-[#2a2a2a]/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="text-sm sm:text-base font-medium text-white line-clamp-2">
                  {item.text}
                </h3>
                {item.meaning && (
                  <p className="text-xs sm:text-sm text-gray-400 line-clamp-2">
                    {item.meaning}
                  </p>
                )}
              </div>
              <ExpressionStatusBadge status={item.status} />
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
              <ExpressionKindBadge kind={item.kind} />
              {item.region && (
                <span className="text-xs text-gray-400">{item.region}</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </>
  );
};

function EmptyExpressions({ hasActiveFilter }: { hasActiveFilter: boolean }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      <p>
        {hasActiveFilter
          ? t("expressions.list.emptyFiltered", "No expressions match these filters")
          : t("expressions.list.empty", "No expressions found")}
      </p>
      {hasActiveFilter && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            router.replace(EXPRESSIONS_LIST_PATH, { scroll: false });
          }}
          className="secondary-btn"
        >
          {t("common.clearFilters", "Clear search & filters")}
        </button>
      )}
    </>
  );
}

export default ExpressionsTable;

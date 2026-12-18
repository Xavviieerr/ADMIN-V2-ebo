"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { EXPRESSIONS_LIST_PATH } from "../model/constants";

const ExpressionsPagination = ({
  currentPage,
  totalPages,
  totalItems,
  limit,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (totalPages < 1) return null;

  const goToPage = (page: number) => {
    if (!Number.isFinite(page)) return;
    const target = Math.min(Math.max(Math.floor(page), 1), Math.max(totalPages, 1));
    if (target === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(target));
    router.push(`${EXPRESSIONS_LIST_PATH}?${params.toString()}`, { scroll: false });
  };

  const start = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, totalItems);
  const rangeText = t(
    "common.showingRangeOfTotal",
    "Showing {start}–{end} of {total}",
  )
    .replace("{start}", String(start))
    .replace("{end}", String(end))
    .replace("{total}", String(totalItems));

  const pages: number[] = [];
  for (let num = 1; num <= totalPages; num++) {
    if (
      num === 1 ||
      num === totalPages ||
      Math.abs(num - currentPage) <= 1
    ) {
      pages.push(num);
    }
  }

  return (
    <div className="flex max-md:flex-col-reverse gap-4 w-full max-md:text-sm justify-between md:items-center items-center self-center mt-10 pb-20">
      <p>{rangeText}</p>
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:gap-x-3">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label={t("expressions.pager.prev", "Previous page")}
          className="disabled:opacity-30 disabled:cursor-default cursor-pointer"
        >
          <ChevronLeft />
        </button>
        {pages.map((page, index) => {
          const previous = pages[index - 1];
          const showEllipsis = previous !== undefined && page - previous > 1;
          return (
            <React.Fragment key={page}>
              {showEllipsis && <span aria-hidden="true">…</span>}
              <button
                type="button"
                onClick={() => goToPage(page)}
                aria-current={page === currentPage ? "page" : undefined}
                aria-label={t("expressions.pager.goTo", "Go to page {num}").replace(
                  "{num}",
                  String(page),
                )}
                className={`w-8 h-8 rounded flex items-center justify-center cursor-pointer ${
                  page === currentPage ? "bg-foreground-50 text-base-bg" : ""
                }`}
              >
                {page}
              </button>
            </React.Fragment>
          );
        })}
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label={t("expressions.pager.next", "Next page")}
          className="disabled:opacity-30 disabled:cursor-default cursor-pointer"
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
};

export default ExpressionsPagination;

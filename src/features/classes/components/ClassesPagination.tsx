"use client";

import React, { useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { CLASSES_LIST_PATH } from "../model/constants";

const ClassesPagination = ({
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

  const goToPage = useCallback(
    (page: number) => {
      if (!Number.isFinite(page)) return;
      const target = Math.min(Math.max(Math.floor(page), 1), Math.max(totalPages, 1));
      if (target === currentPage) return;
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", String(target));
      router.push(`${CLASSES_LIST_PATH}?${params.toString()}`, { scroll: false });
    },
    [currentPage, router, searchParams, totalPages],
  );

  if (totalPages < 1) return null;

  const start = totalItems === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end = Math.min(currentPage * limit, totalItems);
  const rangeText = t(
    "common.showingRangeOfTotal",
    "Showing {start}-{end} of {total}",
  )
    .replace("{start}", String(start))
    .replace("{end}", String(end))
    .replace("{total}", String(totalItems));

  const pages: (number | "start-ellipsis" | "end-ellipsis")[] = [];
  for (let num = 1; num <= totalPages; num++) {
    if (
      num === 1 ||
      num === totalPages ||
      Math.abs(num - currentPage) <= 1 ||
      (currentPage <= 3 && num <= 4) ||
      (currentPage >= totalPages - 2 && num >= totalPages - 3)
    ) {
      pages.push(num);
    } else if (
      num < currentPage &&
      pages[pages.length - 1] !== "start-ellipsis"
    ) {
      pages.push("start-ellipsis");
    } else if (
      num > currentPage &&
      pages[pages.length - 1] !== "end-ellipsis"
    ) {
      pages.push("end-ellipsis");
    }
  }

  const pageButtonClass = (num: number) =>
    `${
      num === currentPage ? "bg-foreground-50 text-base-bg" : ""
    } flex h-8 w-8 items-center justify-center rounded`;

  return (
    <div className="mt-10 flex w-full flex-col-reverse items-center justify-between gap-4 pb-20 text-sm md:flex-row md:items-center md:text-base">
      <p>{rangeText}</p>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-4">
        {currentPage !== 1 ? (
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            aria-label={t("classes.pager.prev", "Previous page")}
          >
            <ChevronLeft />
          </button>
        ) : (
          <ChevronLeft
            className="cursor-default text-gray-txt-50/50"
            aria-hidden="true"
          />
        )}

        {pages.map((entry) =>
          entry === "start-ellipsis" || entry === "end-ellipsis" ? (
            <p key={entry} aria-hidden="true">
              ...
            </p>
          ) : (
            <button
              type="button"
              key={entry}
              onClick={() => goToPage(entry)}
              className="cursor-pointer"
              aria-label={t("classes.pager.goTo", "Go to page {num}").replace(
                "{num}",
                String(entry),
              )}
              aria-current={entry === currentPage ? "page" : undefined}
            >
              <div className={pageButtonClass(entry)}>{entry}</div>
            </button>
          ),
        )}

        {currentPage !== totalPages ? (
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            aria-label={t("classes.pager.next", "Next page")}
          >
            <ChevronRight />
          </button>
        ) : (
          <ChevronRight
            className="cursor-default text-gray-txt-50/50"
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
};

export default ClassesPagination;

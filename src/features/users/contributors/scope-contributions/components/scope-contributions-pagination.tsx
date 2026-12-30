"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | "..."> {
  const pages: Array<number | "..."> = [];
  const maxVisible = 4;

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages;
  }

  pages.push(1);
  if (currentPage <= 3) {
    for (let i = 2; i <= 4; i++) pages.push(i);
    pages.push("...");
    pages.push(totalPages);
  } else if (currentPage >= totalPages - 2) {
    pages.push("...");
    for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push("...");
    for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
    pages.push("...");
    pages.push(totalPages);
  }

  return pages;
}

const ScopeContributionsPagination = ({
  basePath,
  currentPage,
  totalPages,
  totalItems,
  limit,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const searchParams = useSearchParams();

  if (totalPages < 1) return null;

  const buildLink = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  };

  const startItem = totalItems > 0 ? (currentPage - 1) * limit + 1 : 0;
  const endItem = Math.min(currentPage * limit, totalItems);
  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className="mt-10 flex w-full items-center justify-between gap-4 pb-20 font-header max-md:flex-col-reverse max-md:text-sm">
      <p className="text-sm text-gray-400">
        {totalItems > 0
          ? t("common.showingRangeOfTotal", "Showing {start}-{end} of {total}")
              .replace("{start}", String(startItem))
              .replace("{end}", String(endItem))
              .replace("{total}", String(totalItems))
          : t("common.pageOf", "Page {current} of {total}")
              .replace("{current}", String(currentPage))
              .replace("{total}", String(totalPages))}
      </p>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-1 overflow-x-auto font-bold text-plain-gray-800 no-scrollbar">
        {currentPage <= 1 ? (
          <span
            aria-label={t("common.previousPage", "Previous page")}
            aria-disabled="true"
            className="cursor-default rounded p-1 opacity-40 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </span>
        ) : (
          <Link
            href={buildLink(currentPage - 1)}
            aria-label={t("common.previousPage", "Previous page")}
            className="rounded p-1 transition-colors hover:bg-white/10"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
        )}

        {pages.map((page, index) =>
          typeof page === "string" ? (
            <span key={`ellipsis-${index}`} className="px-1 text-gray-500">
              ...
            </span>
          ) : page === currentPage ? (
            <span
              key={page}
              aria-current="page"
              className="flex h-8 w-8 items-center justify-center rounded bg-foreground-50 text-sm text-base-bg transition-colors"
            >
              {page}
            </span>
          ) : (
            <Link
              key={page}
              href={buildLink(page)}
              className="flex h-8 w-8 items-center justify-center rounded text-sm text-gray-300 transition-colors hover:bg-white/10"
            >
              {page}
            </Link>
          ),
        )}

        {currentPage >= totalPages ? (
          <span
            aria-label={t("common.nextPage", "Next page")}
            aria-disabled="true"
            className="cursor-default rounded p-1 opacity-40 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </span>
        ) : (
          <Link
            href={buildLink(currentPage + 1)}
            aria-label={t("common.nextPage", "Next page")}
            className="rounded p-1 transition-colors hover:bg-white/10"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default ScopeContributionsPagination;

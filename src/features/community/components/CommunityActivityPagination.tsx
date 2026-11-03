"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { COMMUNITY_LIST_PATH } from "../model/constants";
import { interpolate } from "../model/format";

const CommunityActivityPagination = ({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (totalPages <= 1) return null;

  const goToPage = (page: number) => {
    const target = Math.min(Math.max(Math.floor(page), 1), totalPages);
    if (target === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    if (target > 1) params.set("activityPage", String(target));
    else params.delete("activityPage");
    router.push(`${COMMUNITY_LIST_PATH}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center justify-between border-t border-white/5 px-1 pt-3">
      <span className="text-[11px] text-gray-500">
        {interpolate(t("common.pageOf", "Page {current} of {total}"), {
          current: currentPage,
          total: totalPages,
        })}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label={t("common.previousPage", "Previous page")}
          className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label={t("common.nextPage", "Next page")}
          className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default CommunityActivityPagination;

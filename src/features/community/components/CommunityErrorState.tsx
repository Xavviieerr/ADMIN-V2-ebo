"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useClearCommunityFilters } from "../list/useClearFilters";

const CommunityErrorState = ({ message }: { message?: string }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasActiveFilter, clearAll } = useClearCommunityFilters();

  return (
    <div
      role="alert"
      className="flex min-h-[320px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-red-400/15 bg-[#1E1E1E] px-6 py-14 text-center xl:min-h-0"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-400/10 text-red-300">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h2 className="text-base font-semibold text-white">
        {t("community.error.title", "Could not load flagged posts")}
      </h2>
      <p className="max-w-md text-sm leading-relaxed text-gray-500">
        {t(
          "community.error.description",
          "Please try again or refresh the page.",
        )}
      </p>
      {message && (
        <p className="max-w-xl break-words text-xs text-gray-400">{message}</p>
      )}
      {hasActiveFilter && (
        <button type="button" onClick={clearAll} className="secondary-btn mt-2">
          {t("common.clearFilters", "Clear search & filters")}
        </button>
      )}
    </div>
  );
};

export default CommunityErrorState;

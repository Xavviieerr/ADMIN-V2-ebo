"use client";

import React from "react";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/**
 * Legacy `submitted` records behave like `pending` in the workflow, so they
 * share the pending badge instead of leaking the raw backend word into the UI.
 */
const FolktaleStatusBadge = ({ status }: { status: string }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const normalised = status === "submitted" ? "pending" : status;

  if (normalised === "draft") {
    return (
      <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-gray-500/15 text-gray-300">
        {t("folktales.statuses.draft", "Draft")}
      </span>
    );
  }

  if (normalised === "archived") {
    return (
      <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-blue-500/15 text-blue-300">
        {t("folktales.statuses.archived", "Archived")}
      </span>
    );
  }

  return <StatusCard status={normalised} />;
};

export default FolktaleStatusBadge;

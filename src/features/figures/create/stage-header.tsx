"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/**
 * Shared header for an optional wizard stage: title, "Optional" badge,
 * one-line hint and the Done action. Used by Biography, Family and
 * Timeline & Links so their shells only own their fields.
 */
const StageHeader = ({
  titleKey,
  titleFallback,
  hintKey,
  hintFallback,
  onDone,
}: {
  titleKey: string;
  titleFallback: string;
  hintKey: string;
  hintFallback: string;
  onDone: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-white font-medium text-lg">
            {t(titleKey, titleFallback)}
          </h2>
          <span className="rounded-full bg-foreground/15 px-2 py-0.5 text-[11px] font-medium text-foreground">
            {t("figures.form.optional", "Optional")}
          </span>
        </div>
        <p className="mt-1 text-sm text-gray-400">{t(hintKey, hintFallback)}</p>
      </div>

      <button type="button" onClick={onDone} className="primary-btn font-medium">
        {t("figures.form.doneBtn", "Done")}
      </button>
    </div>
  );
};

export default StageHeader;

"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/** Add/edit fields for one biography chapter (section). */
const ChapterForm = ({
  title,
  onTitleChange,
  overview,
  onOverviewChange,
  showCancel,
  onCancel,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  overview: string;
  onOverviewChange: (value: string) => void;
  showCancel: boolean;
  onCancel: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="bio-section-title">
          {t("figures.form.chapterTitleLabel", "Chapter heading")}{" "}
          <span aria-hidden="true" className="text-red-400">
            *
          </span>
        </label>
        <input
          id="bio-section-title"
          className="input"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t("figures.form.chapterTitlePh", "e.g. Early Life")}
        />
      </div>

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="bio-section-overview">
          {t("figures.form.chapterIntroLabel", "Chapter intro (optional)")}
        </label>
        <textarea
          id="bio-section-overview"
          className="input min-h-20 custom-scrollbar"
          value={overview}
          onChange={(e) => onOverviewChange(e.target.value)}
          placeholder={t(
            "figures.form.chapterIntroPh",
            "One or two sentences shown under the chapter heading",
          )}
        />
      </div>

      {showCancel && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={onCancel} className="secondary-btn w-fit">
            {t("common.cancel", "Cancel")}
          </button>
        </div>
      )}
    </>
  );
};

export default ChapterForm;

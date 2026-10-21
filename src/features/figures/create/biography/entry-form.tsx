"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import StagedImageField from "../StagedImageField";

/** Add/edit fields for one biography entry, inside a chapter. */
const EntryForm = ({
  sectionKey,
  title,
  onTitleChange,
  content,
  onContentChange,
  photo,
  onPhotoChange,
  showCancel,
  onCancel,
}: {
  /** Stable key used for label/input ids (chapter id or title). */
  sectionKey: string;
  title: string;
  onTitleChange: (value: string) => void;
  content: string;
  onContentChange: (value: string) => void;
  photo: string;
  onPhotoChange: (value: string) => void;
  showCancel: boolean;
  onCancel: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor={`entry-title-${sectionKey}`}>
          {t("figures.form.entryHeadingLabel", "Entry heading")}{" "}
          <span aria-hidden="true" className="text-red-400">
            *
          </span>
        </label>
        <input
          id={`entry-title-${sectionKey}`}
          className="input"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder={t("figures.form.entryHeadingPh", "e.g. Birth and childhood")}
        />
      </div>

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor={`entry-content-${sectionKey}`}>
          {t("figures.form.entryTextLabel", "Entry text")}{" "}
          <span aria-hidden="true" className="text-red-400">
            *
          </span>
        </label>
        <textarea
          id={`entry-content-${sectionKey}`}
          className="input min-h-24 custom-scrollbar"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder={t("figures.form.entryTextPh", "Write this part of the story…")}
        />
        <p className="text-xs text-gray-500">
          {t("figures.form.entryContentHint", "At least 10 characters")}
        </p>
      </div>

      <StagedImageField
        label={t("figures.form.entryPhotosLabel", "Entry photo")}
        value={photo}
        onChange={onPhotoChange}
      />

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

export default EntryForm;

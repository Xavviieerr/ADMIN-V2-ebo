"use client";

import React from "react";
import { BaseInput } from "@/features/shared";
import { Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { IllustrationDraft } from "../model/payload";
import { FolktaleImageField } from "./FolktaleMedia";
import FormFieldError from "./FormFieldError";

/**
 * Editable illustration row used inside the create wizard. The same fields are
 * rendered read-only-ish in the detail editor, but there each row is saved
 * through its own API call.
 */
export default function IllustrationDraftFields({
  item,
  index,
  error,
  patch,
  remove,
  placed,
}: {
  item: IllustrationDraft;
  index: number;
  error?: string;
  patch: (values: Partial<IllustrationDraft>) => void;
  remove: () => void;
  /** Whether the story already uses this illustration's marker. */
  placed?: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-medium">
            {t("folktales.form.illustrationNumber", "Illustration")} {index + 1}
          </h4>
          <span
            className={`rounded-full border px-2 py-0.5 text-xs ${
              placed
                ? "border-base-green/40 text-base-green"
                : "border-amber-400/40 text-amber-300"
            }`}
          >
            {placed
              ? t("folktales.form.illustrationPlaced", "Placed in story")
              : t("folktales.form.illustrationNotPlaced", "Not in story yet")}
          </span>
        </div>
        <button
          type="button"
          onClick={remove}
          className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1"
        >
          <Trash2 size={15} /> {t("common.delete", "Delete")}
        </button>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
        <FolktaleImageField
          label={t("folktales.form.illustrationImage", "Image *")}
          hint={t(
            "folktales.form.illustrationImageHint",
            "Upload the artwork. You will drop it into the story in the next step.",
          )}
          value={item.imageUrl}
          onChange={(url) => patch({ imageUrl: url })}
        />

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <BaseInput
              label={t("folktales.form.illustrationAlt", "Alt text")}
              value={item.altText}
              setValue={(value) => patch({ altText: String(value) })}
              placeholder={t(
                "folktales.form.illustrationAltPlaceholder",
                "Describe the image for screen readers",
              )}
            />
            <p className="text-xs text-gray-400">
              {t(
                "folktales.form.illustrationAltHint",
                "Say what is visible, not what it symbolises. Keep it under one sentence.",
              )}
            </p>
            <FormFieldError message={error} />
          </div>

          <div className="flex flex-col gap-2">
            <BaseInput
              label={t("folktales.form.illustrationCaption", "Caption")}
              value={item.caption}
              setValue={(value) => patch({ caption: String(value) })}
              placeholder={t(
                "folktales.form.illustrationCaptionPlaceholder",
                "e.g. The rabbit waits by the well",
              )}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.illustrator", "Illustrator credit")}
            value={item.illustrator}
            setValue={(value) => patch({ illustrator: String(value) })}
            placeholder={t("folktales.form.illustratorPlaceholder", "Name of the artist")}
          />
        </div>
      </div>
    </div>
  );
}

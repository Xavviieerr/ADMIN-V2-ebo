"use client";

import React from "react";
import { MultiInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomCoreDraft } from "../model/payload";
import { CustomsCoverField, CustomsGalleryField } from "./CustomsMedia";

/** Media and tag fields. Video URLs are intentionally hidden for now. */
const MediaFields = ({
  core,
  patch,
}: {
  core: CustomCoreDraft;
  patch: (values: Partial<CustomCoreDraft>) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6 flex flex-col gap-6">
      <h3 className="font-medium text-lg">
        {t("customs.form.mediaSection", "Media & Metadata")}
      </h3>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
        <CustomsCoverField
          label={t("customs.form.coverImage", "Cover image")}
          value={core.coverImage}
          onChange={(url) => patch({ coverImage: url })}
        />

        <div className="flex flex-col gap-2">
          <MultiInput
            label={t("customs.form.tags", "Tags")}
            values={core.tags}
            addValue={(value) => patch({ tags: [...core.tags, value] })}
            removeValue={(value) =>
              patch({ tags: core.tags.filter((tag) => tag !== value) })
            }
            placeholder={t(
              "customs.form.tagsPlaceholder",
              "Add a tag and press Enter",
            )}
            selectedLabel={t("customs.form.selectedTags", "Selected tags")}
          />
        </div>

        <div className="md:col-span-2">
          <CustomsGalleryField
            label={t("customs.form.gallery", "Gallery images")}
            values={core.images}
            onChange={(urls) => patch({ images: urls })}
          />
        </div>
      </div>
    </section>
  );
};

export default MediaFields;

"use client";

import React from "react";
import { BaseInput, BaseTextArea, MultiInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { PLACE_TYPE_OPTIONS } from "../model/filter-options";
import ImageField from "../create/image-field";
import type { EditPlaceController } from "./useEditPlaceForm";

/** Record-identity card: name, type, description, tags and images. */
const PlaceRecordCard = ({ controller }: { controller: EditPlaceController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { form, patch } = controller;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-4 h-fit">
      <BaseInput
        label={t("places.form.nameLabel", "Name")}
        placeholder={t("places.form.namePh", "Enter the place's name")}
        value={form.name}
        setValue={(v) => patch({ name: v as string })}
      />

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="edit-type">{t("places.form.typeLabel", "Type")}</label>
        <select
          id="edit-type"
          value={form.type}
          onChange={(e) => patch({ type: e.target.value })}
          className="input h-12 capitalize"
        >
          {PLACE_TYPE_OPTIONS.filter((option) => option.value !== "").map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-white bg-secondary-bg"
            >
              {t(option.labelKey ?? "", option.label)}
            </option>
          ))}
        </select>
      </div>

      <BaseTextArea
        label={t("places.form.descriptionLabel", "Description")}
        rows={4}
        placeholder={t("places.form.descriptionPh", "Enter a description (minimum 10 characters)")}
        value={form.description}
        setValue={(v) => patch({ description: v })}
      />

      <MultiInput
        label={t("places.form.tagsLabel", "Tags")}
        placeholder={t("places.form.tagsPh", "Enter a tag")}
        values={form.tags}
        removeValue={(value) => patch({ tags: form.tags.filter((tag) => tag !== value) })}
        addValue={(value) => patch({ tags: [...form.tags, value] })}
      />

      <ImageField
        label={t("places.form.coverLabel", "Cover image")}
        value={form.coverImage}
        onChange={(v) => patch({ coverImage: v as string })}
      />

      <ImageField
        label={t("places.form.imagesLabel", "Gallery images")}
        value={form.images}
        multiple
        onChange={(v) => patch({ images: v as string[] })}
      />
    </div>
  );
};

export default PlaceRecordCard;

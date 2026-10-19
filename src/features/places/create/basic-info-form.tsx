"use client";

import { MultiInput } from "@/features/shared";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddPlaceDraft } from "./context";
import ImageField from "./image-field";
import FieldError, { type FieldErrors } from "./field-error";
import { PLACE_TYPE_OPTIONS } from "../model/filter-options";

const BasicInfoForm = ({ errors = {} }: { errors?: FieldErrors }) => {
  const { basic: formData, setBasic: setFormData } = useAddPlaceDraft();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col w-full gap-4">
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
      {/* Name */}
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="name">
          {t("places.form.nameLabel", "Name")} <span aria-hidden="true" className="text-red-400">*</span>
        </label>
        <input
          type="text"
          id="name"
          placeholder={t("places.form.namePh", "Enter place name")}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input"
          aria-invalid={Boolean(errors.name)}
        />
        {<FieldError errors={errors} field="name" t={t} />}
      </div>

      {/* Type — backend enum values are sent verbatim */}
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="type">
          {t("places.form.typeLabel", "Type")} <span aria-hidden="true" className="text-red-400">*</span>
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          id="type"
          className="input h-12 capitalize"
          aria-invalid={Boolean(errors.type)}
        >
          <option value="" className="text-white bg-secondary-bg">
            {t("places.form.typeLabel", "Type")}
          </option>
          {PLACE_TYPE_OPTIONS.filter((option) => option.value !== "").map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="text-white bg-secondary-bg"
            >
              {option.labelKey ? t(option.labelKey, option.label) : option.label}
            </option>
          ))}
        </select>
        {<FieldError errors={errors} field="type" t={t} />}
      </div>
      </div>

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="summary">
          {t("places.form.descriptionLabel", "Description")} <span aria-hidden="true" className="text-red-400">*</span>
        </label>
        <textarea
          id="summary"
          rows={4}
          placeholder={t("places.form.descriptionPh", "Enter description")}
          value={formData.summary}
          onChange={(e) =>
            setFormData({ ...formData, summary: e.target.value })
          }
          className="input custom-scrollbar"
          aria-invalid={Boolean(errors.description)}
        />
        {<FieldError errors={errors} field="description" t={t} />}
      </div>

      <MultiInput
        label={t("places.form.tagsLabel", "Tags")}
        placeholder={t("places.form.tagsPh", "Enter a tag")}
        values={formData.tags}
        removeValue={(value) =>
          setFormData({
            ...formData,
            tags: formData.tags.filter((tag) => tag !== value),
          })
        }
        addValue={(value) =>
          setFormData({
            ...formData,
            tags: [...formData.tags, value],
          })
        }
      />

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
        <ImageField
          label={t("places.form.coverLabel", "Cover Image")}
          value={formData.coverImage}
          onChange={(value) => setFormData({ ...formData, coverImage: value as string })}
        />

        <ImageField
          label={t("places.form.imagesLabel", "Gallery Images")}
          value={formData.images}
          multiple
          onChange={(value) => setFormData({ ...formData, images: value as string[] })}
        />
      </div>
    </div>
  );
};

export default BasicInfoForm;

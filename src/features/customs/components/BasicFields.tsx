"use client";

import React from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  CUSTOM_CATEGORY_OPTIONS,
  customSubcategoryOptions,
} from "../model/constants";
import type { BooleanDraft, CustomCoreDraft } from "../model/payload";
import type { CustomCoreErrors } from "../model/validation";
import FormFieldError from "./FormFieldError";

/** Core descriptive fields. Media lives in MediaFields. */
const BasicFields = ({
  core,
  errors,
  patch,
  hideHeader = false,
}: {
  core: CustomCoreDraft;
  errors: CustomCoreErrors;
  patch: (values: Partial<CustomCoreDraft>) => void;
  hideHeader?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const subcategoryOptions = customSubcategoryOptions(core.category).filter(
    (option) => option.value !== "",
  );
  // The backend does not cross-validate subcategory against category. If a
  // legacy record carries a value outside the selected group, keep it visible
  // so saving other fields does not silently hide it.
  const hasCurrentSubcategory =
    !core.subCategory ||
    subcategoryOptions.some((option) => option.value === core.subCategory);
  const visibleSubcategories = hasCurrentSubcategory
    ? subcategoryOptions
    : [
        { value: core.subCategory, label: core.subCategory },
        ...subcategoryOptions,
      ];

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
      {!hideHeader && (
        <h3 className="font-medium text-lg mb-6">
          {t("customs.form.coreSection", "Core details")}
        </h3>
      )}

      <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.title", "Title")}
            value={core.title}
            setValue={(value) => patch({ title: String(value) })}
            placeholder={t(
              "customs.form.titlePlaceholder",
              "New Yam Festival",
            )}
          />
          <FormFieldError message={errors.title} />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.localTitle", "Local title")}
            value={core.localTitle}
            setValue={(value) => patch({ localTitle: String(value) })}
            placeholder={t("customs.form.localTitlePlaceholder", "Iri Ji")}
          />
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <BaseTextArea
            label={t("customs.form.shortDescription", "Short description")}
            value={core.shortDescription}
            setValue={(value) => patch({ shortDescription: value })}
            placeholder={t(
              "customs.form.shortDescriptionPlaceholder",
              "An annual harvest celebration where the community gives thanks for a good crop.",
            )}
            rows={3}
          />
          <FormFieldError message={errors.shortDescription} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="custom-category">
            {t("customs.form.category", "Category")}
          </label>
          <select
            id="custom-category"
            className="input"
            value={core.category}
            onChange={(event) =>
              patch({ category: event.target.value, subCategory: "" })
            }
          >
            <option value="">
              {t("customs.form.selectCategory", "Select a category")}
            </option>
            {CUSTOM_CATEGORY_OPTIONS.filter((option) => option.value).map(
              (option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey, option.label)}
                </option>
              ),
            )}
          </select>
          <FormFieldError message={errors.category} />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="custom-subcategory">
            {t("customs.form.subCategory", "Subcategory")}
          </label>
          <select
            id="custom-subcategory"
            className="input"
            value={core.subCategory}
            onChange={(event) => patch({ subCategory: event.target.value })}
          >
            <option value="">
              {t("customs.form.selectSubcategory", "Select a subcategory")}
            </option>
            {visibleSubcategories.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <BaseTextArea
            label={t("customs.form.introDescription", "Introduction")}
            value={core.introDescription}
            setValue={(value) => patch({ introDescription: value })}
            placeholder={t(
              "customs.form.introPlaceholder",
              "The New Yam Festival is an annual celebration marking the end of the harvest season, brought to life through food, music and dance.",
            )}
            rows={5}
          />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.region", "Region")}
            value={core.region}
            setValue={(value) => patch({ region: String(value) })}
            placeholder={t(
              "customs.form.regionPlaceholder",
              "Delta State, Nigeria",
            )}
          />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.season", "Season")}
            value={core.season}
            setValue={(value) => patch({ season: String(value) })}
            placeholder={t(
              "customs.form.seasonPlaceholder",
              "Harvest season",
            )}
          />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.period", "Period")}
            value={core.period}
            setValue={(value) => patch({ period: String(value) })}
            placeholder={t("customs.form.periodPlaceholder", "October")}
          />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("customs.form.historicalOrigin", "Historical origin")}
            value={core.historicalOrigin}
            setValue={(value) => patch({ historicalOrigin: String(value) })}
            placeholder={t(
              "customs.form.historicalOriginPlaceholder",
              "A long-standing harvest tradition passed down through generations.",
            )}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="custom-still-practiced">
            {t("customs.form.isStillPracticed", "Still practiced")}
          </label>
          <select
            id="custom-still-practiced"
            className="input"
            value={core.isStillPracticed}
            onChange={(event) =>
              patch({ isStillPracticed: event.target.value as BooleanDraft })
            }
          >
            <option value="">
              {t("customs.detail.notSpecified", "Not specified")}
            </option>
            <option value="true">{t("customs.detail.yes", "Yes")}</option>
            <option value="false">{t("customs.detail.no", "No")}</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="custom-modern-adaptation">
            {t("customs.form.modernAdaptation", "Modern adaptation")}
          </label>
          <select
            id="custom-modern-adaptation"
            className="input"
            value={core.modernAdaptation}
            onChange={(event) =>
              patch({ modernAdaptation: event.target.value as BooleanDraft })
            }
          >
            <option value="">
              {t("customs.detail.notSpecified", "Not specified")}
            </option>
            <option value="true">{t("customs.detail.yes", "Yes")}</option>
            <option value="false">{t("customs.detail.no", "No")}</option>
          </select>
        </div>
      </div>
    </section>
  );
};

export default BasicFields;

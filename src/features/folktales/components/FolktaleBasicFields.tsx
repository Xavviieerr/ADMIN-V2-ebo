"use client";

import React from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  FOLKTALE_SUMMARY_MAX,
  FOLKTALE_TYPE_OPTIONS,
  folktaleTypeOption,
} from "../model/constants";
import type { FolktaleCoreDraft } from "../model/payload";
import type { FolktaleCoreErrors } from "../model/validation";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import FormFieldError from "./FormFieldError";
import FolktaleRegionField from "./FolktaleRegionField";

function Helper({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-gray-400 leading-relaxed">{children}</p>;
}

/**
 * Core identity fields shared by the create wizard and the edit screen.
 * Every field carries helper copy so an admin can tell what belongs here.
 */
const FolktaleBasicFields = ({
  core,
  errors,
  patch,
  regions = [],
  regionsLoadError = null,
  hideHeader = false,
}: {
  core: FolktaleCoreDraft;
  errors: FolktaleCoreErrors;
  patch: (values: Partial<FolktaleCoreDraft>) => void;
  regions?: ProvinceOption[];
  regionsLoadError?: string | null;
  hideHeader?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const selectedType = folktaleTypeOption(core.type);

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
      {!hideHeader && (
        <div className="mb-6">
          <h3 className="font-medium text-lg">
            {t("folktales.form.detailsSection", "Story identity")}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.form.detailsHint",
              "These details appear in the folktale list and help readers decide what to open. Required fields are marked with an asterisk.",
            )}
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.title", "Title *")}
            value={core.title}
            setValue={(value) => patch({ title: String(value) })}
            placeholder={t(
              "folktales.form.titlePlaceholder",
              "The Tortoise and the Feast",
            )}
          />
          <Helper>
            {t(
              "folktales.form.titleHint",
              "The title readers see first. Use the story’s most recognisable name, at least 2 characters.",
            )}
          </Helper>
          <FormFieldError message={errors.title} />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.localTitle", "Local title")}
            value={core.localTitle}
            setValue={(value) => patch({ localTitle: String(value) })}
            placeholder={t(
              "folktales.form.localTitlePlaceholder",
              "The Tortoise and the Feast",
            )}
          />
          <Helper>
            {t(
              "folktales.form.localTitleHint",
              "Optional. Keep the original Urhobo wording if the story is known by it locally.",
            )}
          </Helper>
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="folktale-type">
            {t("folktales.form.type", "Folktale type *")}
          </label>
          <select
            id="folktale-type"
            className="input"
            value={core.type}
            onChange={(event) => patch({ type: event.target.value })}
          >
            <option value="">
              {t("folktales.form.selectType", "Select the kind of story")}
            </option>
            {FOLKTALE_TYPE_OPTIONS.filter((option) => option.value).map(
              (option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey ?? option.value, option.label)}
                </option>
              ),
            )}
          </select>
          <Helper>
            {selectedType && selectedType.value
              ? t(
                  selectedType.descriptionKey ?? "",
                  selectedType.description ?? "",
                )
              : t(
                  "folktales.form.typeHint",
                  "Choose the description that best matches how the story works. This powers the public type filter.",
                )}
          </Helper>
          <FormFieldError message={errors.type} />
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <BaseTextArea
            label={t("folktales.form.summary", "Summary *")}
            value={core.summary}
            setValue={(value) => patch({ summary: value })}
            placeholder={t(
              "folktales.form.summaryPlaceholder",
              "A clever tortoise tricks the animals of the village at a great feast.",
            )}
            rows={4}
            maxLength={FOLKTALE_SUMMARY_MAX}
          />
          <div className="flex items-start justify-between gap-4">
            <Helper>
              {t(
                "folktales.form.summaryHint",
                "Shown on cards and search results. Say who the story is about and what happens, without giving away the ending.",
              )}
            </Helper>
            <span
              className={`text-xs shrink-0 ${
                core.summary.length > FOLKTALE_SUMMARY_MAX
                  ? "text-red-400"
                  : "text-gray-500"
              }`}
            >
              {core.summary.length}/{FOLKTALE_SUMMARY_MAX}
            </span>
          </div>
          <FormFieldError message={errors.summary} />
        </div>

        <div className="flex flex-col gap-2">
          <FolktaleRegionField
            value={core.region}
            onChange={(value) => patch({ region: value })}
            regions={regions}
            regionsLoadError={regionsLoadError}
          />
          <Helper>
            {t(
              "folktales.form.regionHint",
              "Optional. Where the story is told or collected. Helps readers find tales from their area.",
            )}
          </Helper>
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.collectedYear", "Year collected")}
            value={core.collectedYear}
            setValue={(value) => patch({ collectedYear: String(value) })}
            placeholder={t("folktales.form.collectedYearPlaceholder", "2022")}
          />
          <Helper>
            {t(
              "folktales.form.collectedYearHint",
              "Optional. Use a four-digit year when the recording or interview took place.",
            )}
          </Helper>
          <FormFieldError message={errors.collectedYear} />
        </div>

        <div className="flex flex-col gap-2 md:col-span-2">
          <BaseTextArea
            label={t("folktales.form.sourceNote", "Source note")}
            value={core.sourceNote}
            setValue={(value) => patch({ sourceNote: value })}
            placeholder={t(
              "folktales.form.sourceNotePlaceholder",
              "Collected from an elder in Abraka, Nigeria.",
            )}
            rows={3}
          />
          <Helper>
            {t(
              "folktales.form.sourceNoteHint",
              "Optional but encouraged. Credit the storyteller, book, archive or field visit this version came from.",
            )}
          </Helper>
        </div>
      </div>
    </section>
  );
};

export default FolktaleBasicFields;

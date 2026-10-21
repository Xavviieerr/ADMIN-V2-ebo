"use client";

import { MultiInput } from "@/features/shared";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddFigureDraft } from "./context";
import FieldError, { type FieldErrors } from "./field-error";
import {
  figureGenderDisplay,
  figureGenderPickerOptions,
  FIGURE_OCCUPATION_OPTIONS,
  figureOccupationDisplay,
} from "../model/filter-options";
import StagedImageField from "./StagedImageField";
import DateField from "./date-field";

const BasicInfoForm = ({ errors = {} }: { errors?: FieldErrors }) => {
  const { basic: formData, setBasic: setFormData } = useAddFigureDraft();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const patch = (p: Partial<typeof formData>) => setFormData({ ...formData, ...p });

  return (
    <div className="flex flex-col w-full gap-4 bg-gray-txt-100 rounded-md p-4 md:p-6">
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
        {/* Full name */}
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-fullname">
            {t("figures.form.fullNameLabel", "Full name")}{" "}
            <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <input
            type="text"
            id="fig-fullname"
            placeholder={t("figures.form.fullNamePh", "Enter the figure's full name")}
            value={formData.fullName}
            onChange={(e) => patch({ fullName: e.target.value })}
            className="input"
            aria-invalid={Boolean(errors.fullName)}
          />
          <FieldError errors={errors} field="fullName" t={t} />
        </div>

        {/* Occupation — backend enum sent verbatim */}
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-occupation">
            {t("figures.form.occupationLabel", "Occupation")}{" "}
            <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <select
            id="fig-occupation"
            value={formData.occupation}
            onChange={(e) => patch({ occupation: e.target.value })}
            className="input h-12"
            aria-invalid={Boolean(errors.occupation)}
          >
            <option value="" className="text-white bg-secondary-bg">
              {t("figures.form.occupationLabel", "Occupation")}
            </option>
            {FIGURE_OCCUPATION_OPTIONS.filter((o) => o.value !== "").map((o) => (
              <option key={o.value} value={o.value} className="text-white bg-secondary-bg">
                {figureOccupationDisplay(o, locale)}
              </option>
            ))}
          </select>
          <FieldError errors={errors} field="occupation" t={t} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
        {/* Short bio */}
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-shortbio">
            {t("figures.form.shortBioLabel", "Short bio")}{" "}
            <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <textarea
            id="fig-shortbio"
            rows={3}
            placeholder={t("figures.form.shortBioPh", "Enter a short bio")}
            value={formData.shortBio}
            onChange={(e) => patch({ shortBio: e.target.value })}
            className="input custom-scrollbar min-h-20"
            aria-invalid={Boolean(errors.shortBio)}
          />
          <FieldError errors={errors} field="shortBio" t={t} />
        </div>

        {/* Introduction */}
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-intro">
            {t("figures.form.introBioLabel", "Introduction")}{" "}
            <span aria-hidden="true" className="text-red-400">*</span>
          </label>
          <textarea
            id="fig-intro"
            rows={4}
            placeholder={t("figures.form.introBioPh", "Enter an introduction")}
            value={formData.introBio}
            onChange={(e) => patch({ introBio: e.target.value })}
            className="input custom-scrollbar min-h-24"
            aria-invalid={Boolean(errors.introBio)}
          />
          <FieldError errors={errors} field="introBio" t={t} />
        </div>
      </div>

      {/* Gender */}
      <div className="grid md:grid-cols-3 grid-cols-1 gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-gender">{t("figures.form.genderLabel", "Gender")}</label>
          <select
            id="fig-gender"
            value={formData.gender}
            onChange={(e) => patch({ gender: e.target.value })}
            className="input h-12"
          >
            {figureGenderPickerOptions(formData.gender).map((o) => (
              <option key={o.value} value={o.value} className="text-white bg-secondary-bg">
                {figureGenderDisplay(o, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dates get their own row: the segmented calendar/BC control needs width. */}
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
        <DateField
          id="fig-dob"
          label={t("figures.form.dobLabel", "Date of birth")}
          value={formData.dateOfBirth}
          onChange={(v) => patch({ dateOfBirth: v })}
          t={t}
          error={errors.dateOfBirth}
        />

        <DateField
          id="fig-dod"
          label={t("figures.form.dodLabel", "Date of death")}
          value={formData.dateOfDeath}
          onChange={(v) => patch({ dateOfDeath: v })}
          t={t}
          error={errors.dateOfDeath}
        />
      </div>

      <div className="grid md:grid-cols-3 grid-cols-1 gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-pob">{t("figures.form.pobLabel", "Place of birth")}</label>
          <input
            id="fig-pob"
            placeholder={t("figures.form.pobPh", "Enter place of birth")}
            value={formData.placeOfBirth}
            onChange={(e) => patch({ placeOfBirth: e.target.value })}
            className="input"
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-nationality">{t("figures.form.nationalityLabel", "Nationality")}</label>
          <input
            id="fig-nationality"
            placeholder={t("figures.form.nationalityPh", "Enter nationality")}
            value={formData.nationality}
            onChange={(e) => patch({ nationality: e.target.value })}
            className="input"
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-ethnicity">{t("figures.form.ethnicityLabel", "Ethnicity")}</label>
          <input
            id="fig-ethnicity"
            placeholder={t("figures.form.ethnicityPh", "Enter ethnicity")}
            value={formData.ethnicity}
            onChange={(e) => patch({ ethnicity: e.target.value })}
            className="input"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 grid-cols-1 gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-religion">{t("figures.form.religionLabel", "Religion")}</label>
          <input
            id="fig-religion"
            value={formData.religion}
            onChange={(e) => patch({ religion: e.target.value })}
            className="input"
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-era">{t("figures.form.eraLabel", "Era")}</label>
          <input
            id="fig-era"
            value={formData.era}
            onChange={(e) => patch({ era: e.target.value })}
            className="input"
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-region">{t("figures.form.regionLabel", "Region")}</label>
          <input
            id="fig-region"
            value={formData.region}
            onChange={(e) => patch({ region: e.target.value })}
            className="input"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-cause">{t("figures.form.causeOfDeathLabel", "Cause of death")}</label>
          <input
            id="fig-cause"
            value={formData.causeOfDeath}
            onChange={(e) => patch({ causeOfDeath: e.target.value })}
            className="input"
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fig-note">{t("figures.form.suggestionNoteLabel", "Suggestion note")}</label>
          <input
            id="fig-note"
            value={formData.suggestionNote}
            onChange={(e) => patch({ suggestionNote: e.target.value })}
            className="input"
          />
        </div>
      </div>

      <MultiInput
        label={t("figures.form.otherNamesLabel", "Other names")}
        placeholder={t("figures.form.otherNamesPh", "Enter another name")}
        values={formData.otherNames}
        addValue={(value) => patch({ otherNames: [...formData.otherNames, value] })}
        removeValue={(value) =>
          patch({ otherNames: formData.otherNames.filter((n) => n !== value) })
        }
      />

      <MultiInput
        label={t("figures.form.tagsLabel", "Tags")}
        placeholder={t("figures.form.tagsPh", "Enter a tag")}
        values={formData.tags}
        addValue={(value) => patch({ tags: [...formData.tags, value] })}
        removeValue={(value) => patch({ tags: formData.tags.filter((tag) => tag !== value) })}
      />

      <MultiInput
        label={t("figures.form.achievementsLabel", "Notable achievements")}
        placeholder={t("figures.form.achievementsPh", "Enter an achievement")}
        values={formData.notableAchievements}
        addValue={(value) => patch({ notableAchievements: [...formData.notableAchievements, value] })}
        removeValue={(value) =>
          patch({ notableAchievements: formData.notableAchievements.filter((a) => a !== value) })
        }
      />

      <div className="flex flex-col gap-2 w-full">
        <StagedImageField
          label={t("figures.form.photoLabel", "Profile photo")}
          value={formData.profilePhoto}
          onChange={(url) => patch({ profilePhoto: url })}
        />
      </div>
    </div>
  );
};

export default BasicInfoForm;

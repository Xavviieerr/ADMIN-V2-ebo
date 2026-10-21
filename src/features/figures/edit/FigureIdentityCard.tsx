"use client";

import React from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import StagedImageField from "../create/StagedImageField";
import {
  FIGURE_OCCUPATION_OPTIONS,
  figureGenderDisplay,
  figureGenderPickerOptions,
  figureOccupationDisplay,
} from "../model/filter-options";
import type { EditFigureFormController } from "./useEditFigureForm";

/** Identity card on the figure edit screen. */
const FigureIdentityCard = ({ controller }: { controller: EditFigureFormController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { form, patch } = controller;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-4 h-fit">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>{t("figures.form.basicInfoTitle", "Figure Details")}</h2>
      </div>

      <BaseInput
        label={t("figures.form.fullNameLabel", "Full name")}
        placeholder={t("figures.form.fullNamePh", "Enter the figure's full name")}
        value={form.fullName}
        setValue={(value) => patch({ fullName: value as string })}
      />

      <div className="grid sm:grid-cols-2 grid-cols-1 gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="edit-occupation">
            {t("figures.form.occupationLabel", "Occupation")}
          </label>
          <select
            id="edit-occupation"
            className="input h-12"
            value={form.occupation}
            onChange={(e) => patch({ occupation: e.target.value })}
          >
            <option value="" className="text-white bg-secondary-bg">
              —
            </option>
            {FIGURE_OCCUPATION_OPTIONS.filter((option) => option.value).map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="text-white bg-secondary-bg"
              >
                {figureOccupationDisplay(option, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="edit-gender">{t("figures.form.genderLabel", "Gender")}</label>
          <select
            id="edit-gender"
            className="input h-12"
            value={form.gender}
            onChange={(e) => patch({ gender: e.target.value })}
          >
            {figureGenderPickerOptions(form.gender).map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="text-white bg-secondary-bg"
              >
                {figureGenderDisplay(option, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <BaseTextArea
        label={t("figures.form.shortBioLabel", "Short bio")}
        rows={3}
        placeholder={t("figures.form.shortBioPh", "A short summary (minimum 10 characters)")}
        value={form.shortBio}
        setValue={(value) => patch({ shortBio: value })}
      />

      <BaseTextArea
        label={t("figures.form.introBioLabel", "Introduction")}
        rows={4}
        placeholder={t("figures.form.introBioPh", "A longer introduction")}
        value={form.introBio}
        setValue={(value) => patch({ introBio: value })}
      />

      <StagedImageField
        label={t("figures.form.photoLabel", "Profile photo")}
        value={form.profilePhoto}
        onChange={(value) => patch({ profilePhoto: value })}
      />
    </div>
  );
};

export default FigureIdentityCard;

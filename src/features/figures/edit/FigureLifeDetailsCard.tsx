"use client";

import React from "react";
import { BaseInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import DateField from "../create/date-field";
import type { EditFigureFormController } from "./useEditFigureForm";

/** Life-dates / origins card on the figure edit screen. */
const FigureLifeDetailsCard = ({ controller }: { controller: EditFigureFormController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { form, patch } = controller;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-4 h-fit">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>{t("figures.form.lifeDetailsTitle", "Life Details")}</h2>
      </div>

      <DateField
        id="edit-dob"
        label={t("figures.form.dobLabel", "Date of birth")}
        value={form.dateOfBirth}
        onChange={(value) => patch({ dateOfBirth: value })}
        t={t}
      />

      <DateField
        id="edit-dod"
        label={t("figures.form.dodLabel", "Date of death")}
        value={form.dateOfDeath}
        onChange={(value) => patch({ dateOfDeath: value })}
        t={t}
      />

      <BaseInput
        label={t("figures.form.pobLabel", "Place of birth")}
        placeholder={t("figures.form.pobPh", "Enter the place of birth")}
        value={form.placeOfBirth}
        setValue={(value) => patch({ placeOfBirth: value as string })}
      />

      <BaseInput
        label={t("figures.form.nationalityLabel", "Nationality")}
        placeholder={t("figures.form.nationalityPh", "Enter the nationality")}
        value={form.nationality}
        setValue={(value) => patch({ nationality: value as string })}
      />

      <BaseInput
        label={t("figures.form.ethnicityLabel", "Ethnicity")}
        placeholder={t("figures.form.ethnicityPh", "Enter the ethnicity")}
        value={form.ethnicity}
        setValue={(value) => patch({ ethnicity: value as string })}
      />
    </div>
  );
};

export default FigureLifeDetailsCard;

"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import DateField from "../date-field";
import StagedImageField from "../StagedImageField";
import {
  FIGURE_OCCUPATION_OPTIONS,
  FIGURE_RELATIONSHIP_OPTIONS,
  figureOccupationDisplay,
  figureRelationshipDisplay,
} from "../../model/filter-options";
import type { FamilyMemberFormController } from "./useFamilyMemberForm";

/** Add/edit fields for one family member. */
const FamilyMemberForm = ({ form }: { form: FamilyMemberFormController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fam-name">
            {t("figures.form.familyNameLabel", "Name")}{" "}
            <span aria-hidden="true" className="text-red-400">
              *
            </span>
          </label>
          <input
            id="fam-name"
            className="input"
            value={form.name}
            onChange={(e) => form.setName(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fam-relationship">
            {t("figures.form.familyRelationshipLabel", "Relationship")}
          </label>
          <select
            id="fam-relationship"
            className="input h-12"
            value={form.relationship}
            onChange={(e) => form.setRelationship(e.target.value)}
          >
            {FIGURE_RELATIONSHIP_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="text-white bg-secondary-bg"
              >
                {figureRelationshipDisplay(option, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fam-occupation">
            {t("figures.form.familyOccupationLabel", "Occupation")}
          </label>
          <select
            id="fam-occupation"
            className="input h-12"
            value={form.occupation}
            onChange={(e) => form.setOccupation(e.target.value)}
          >
            <option value="" className="text-white bg-secondary-bg">
              {t("figures.form.familyOccupationLabel", "Occupation")}
            </option>
            {FIGURE_OCCUPATION_OPTIONS.filter((option) => option.value !== "").map((option) => (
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
          <label htmlFor="fam-bio">{t("figures.form.familyBioLabel", "Bio")}</label>
          <input
            id="fam-bio"
            className="input"
            value={form.bio}
            onChange={(e) => form.setBio(e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
        <DateField
          id="fam-dob"
          label={t("figures.form.familyDobLabel", "Date of birth")}
          value={form.dateOfBirth}
          onChange={form.setDateOfBirth}
          t={t}
        />

        <DateField
          id="fam-dod"
          label={t("figures.form.familyDodLabel", "Date of death")}
          value={form.dateOfDeath}
          onChange={form.setDateOfDeath}
          t={t}
        />
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-3 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fam-marriage">
            {t("figures.form.familyMarriageLabel", "Marriage year")}
          </label>
          <input
            id="fam-marriage"
            placeholder={t("figures.form.yearPh", "Year, e.g. 1962")}
            className="input"
            value={form.marriageYear}
            onChange={(e) => form.setMarriageYear(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="fam-divorce">
            {t("figures.form.familyDivorceLabel", "Divorce year")}
          </label>
          <input
            id="fam-divorce"
            placeholder={t("figures.form.yearPh", "Year, e.g. 1962")}
            className="input"
            value={form.divorceYear}
            onChange={(e) => form.setDivorceYear(e.target.value)}
          />
        </div>
      </div>

      <StagedImageField
        label={t("figures.form.familyPhotoLabel", "Photo")}
        value={form.photo}
        onChange={form.setPhoto}
      />

      {form.editingIndex !== null && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={form.reset} className="secondary-btn w-fit">
            {t("common.cancel", "Cancel")}
          </button>
        </div>
      )}
    </>
  );
};

export default FamilyMemberForm;

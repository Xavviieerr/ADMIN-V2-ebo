"use client";

import React from "react";
import { KeyValueParagraph } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import PreviewSection from "./PreviewSection";
import { previewGender, previewOccupation } from "./labels";
import type { FigureBasicDraft } from "../../model/draft";

const PreviewBasicSection = ({
  basic,
  empty,
}: {
  basic: FigureBasicDraft;
  empty: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <PreviewSection
      title={t("figures.preview.basicTitle", "Figure Details")}
      stage="basicInfo"
    >
      <KeyValueParagraph item={t("figures.form.fullNameLabel", "Full name")} value={basic.fullName || empty} />
      <KeyValueParagraph item={t("figures.form.occupationLabel", "Occupation")} value={previewOccupation(basic.occupation, locale, empty)} />
      <KeyValueParagraph item={t("figures.form.shortBioLabel", "Short bio")} value={basic.shortBio || empty} />
      <KeyValueParagraph item={t("figures.form.introBioLabel", "Introduction")} value={basic.introBio || empty} />
      <KeyValueParagraph item={t("figures.form.genderLabel", "Gender")} value={previewGender(basic.gender, locale, empty)} />
      <KeyValueParagraph item={t("figures.form.dobLabel", "Date of birth")} value={basic.dateOfBirth || empty} />
      <KeyValueParagraph item={t("figures.form.dodLabel", "Date of death")} value={basic.dateOfDeath || empty} />
      <KeyValueParagraph item={t("figures.form.pobLabel", "Place of birth")} value={basic.placeOfBirth || empty} />
      <KeyValueParagraph item={t("figures.form.nationalityLabel", "Nationality")} value={basic.nationality || empty} />
      <KeyValueParagraph item={t("figures.form.ethnicityLabel", "Ethnicity")} value={basic.ethnicity || empty} />
      <KeyValueParagraph item={t("figures.form.religionLabel", "Religion")} value={basic.religion || empty} />
      <KeyValueParagraph item={t("figures.form.eraLabel", "Era")} value={basic.era || empty} />
      <KeyValueParagraph item={t("figures.form.regionLabel", "Region")} value={basic.region || empty} />
      <KeyValueParagraph item={t("figures.form.causeOfDeathLabel", "Cause of death")} value={basic.causeOfDeath || empty} />
      <KeyValueParagraph item={t("figures.form.suggestionNoteLabel", "Suggestion note")} value={basic.suggestionNote || empty} />
      <KeyValueParagraph item={t("figures.form.otherNamesLabel", "Other names")} value={basic.otherNames.length ? basic.otherNames.join(", ") : empty} />
      <KeyValueParagraph item={t("figures.form.tagsLabel", "Tags")} value={basic.tags.length ? basic.tags.join(", ") : empty} />
      <KeyValueParagraph item={t("figures.form.achievementsLabel", "Notable achievements")} value={basic.notableAchievements.length ? basic.notableAchievements.join(", ") : empty} />
    </PreviewSection>
  );
};

export default PreviewBasicSection;

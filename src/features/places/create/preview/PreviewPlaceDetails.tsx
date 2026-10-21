"use client";

import React from "react";
import Link from "next/link";
import { KeyValueParagraph } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { SectionCard } from "../../components/section-card";
import { placeTypeLabel } from "../../model/filter-options";
import { placeStageHref } from "../../model/routes";
import type { PlaceBasicDraft } from "../../model/draft";

/** Preview: name, type, description and tags. */
const PreviewPlaceDetails = ({ basic }: { basic: PlaceBasicDraft }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const empty = t("places.preview.noValue", "No information available");

  return (
    <SectionCard
      title={t("places.preview.basicTitle", "Place Details")}
      action={
        <Link
          href={placeStageHref("basicInfo")}
          className="text-sm underline text-gray-300 hover:text-white shrink-0"
        >
          {t("places.stages.editDetails", "Edit Details")}
        </Link>
      }
    >
      <KeyValueParagraph item={t("places.form.nameLabel", "Name")} value={basic.name || empty} />
      <KeyValueParagraph
        item={t("places.form.typeLabel", "Type")}
        value={basic.type ? placeTypeLabel(basic.type) : empty}
      />
      <KeyValueParagraph
        item={t("places.form.descriptionLabel", "Description")}
        value={basic.summary || empty}
      />
      <KeyValueParagraph
        item={t("places.form.tagsLabel", "Tags")}
        value={basic.tags.length > 0 ? basic.tags.join(", ") : empty}
      />
    </SectionCard>
  );
};

export default PreviewPlaceDetails;

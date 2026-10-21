"use client";

import React from "react";
import Link from "next/link";
import { KeyValueParagraph } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { SectionCard } from "../../components/section-card";
import { placeStageHref } from "../../model/routes";
import type { PlaceLocationDraft } from "../../model/draft";

/** Preview: city, state, country, address and coordinates. */
const PreviewLocationDetails = ({ location }: { location: PlaceLocationDraft }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const empty = t("places.preview.noValue", "No information available");

  return (
    <SectionCard
      title={t("places.preview.locationTitle", "Location Information")}
      action={
        <Link
          href={placeStageHref("location")}
          className="text-sm underline text-gray-300 hover:text-white shrink-0"
        >
          {t("places.stages.editDetails", "Edit Details")}
        </Link>
      }
    >
      <KeyValueParagraph item={t("places.form.cityLabel", "City")} value={location.city || empty} />
      <KeyValueParagraph item={t("places.form.stateLabel", "State")} value={location.state || empty} />
      <KeyValueParagraph
        item={t("places.form.countryLabel", "Country")}
        value={location.country || empty}
      />
      <KeyValueParagraph
        item={t("places.form.addressLabel", "Address")}
        value={location.address || empty}
      />
      <KeyValueParagraph item={t("places.form.latLabel", "Latitude")} value={location.lat || empty} />
      <KeyValueParagraph
        item={t("places.form.longLabel", "Longitude")}
        value={location.long || empty}
      />
    </SectionCard>
  );
};

export default PreviewLocationDetails;

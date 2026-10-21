"use client";

import React from "react";
import Link from "next/link";
import { KeyValueParagraph } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { SectionCard } from "../../components/section-card";
import { BUSINESS_CATEGORY_OPTIONS, WEEK_DAYS } from "../../model/filter-options";
import { placeStageHref } from "../../model/routes";
import type { PlaceProfileDraft } from "../../model/draft";

/** Preview: business profile fields and weekly opening hours. */
const PreviewBusinessDetails = ({ profile }: { profile: PlaceProfileDraft | null }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const empty = t("places.preview.noValue", "No information available");

  const categoryLabel = (value: string | undefined) => {
    if (!value) return empty;
    const option = BUSINESS_CATEGORY_OPTIONS.find((o) => o.value === value);
    return option
      ? option.labelKey
        ? t(option.labelKey, option.label)
        : option.label
      : value;
  };

  const hoursEntries = Object.entries(profile?.openingHours ?? {});

  return (
    <SectionCard
      title={t("places.preview.businessTitle", "Business Information")}
      action={
        <Link
          href={placeStageHref("business")}
          className="text-sm underline text-gray-300 hover:text-white shrink-0"
        >
          {t("places.stages.editDetails", "Edit Details")}
        </Link>
      }
    >
      {profile ? (
        <>
          <KeyValueParagraph
            item={t("places.form.categoryLabel", "Category")}
            value={categoryLabel(profile.category)}
          />
          <KeyValueParagraph
            item={t("places.form.phoneLabel", "Phone number")}
            value={profile.phoneNumber.trim() || empty}
          />
          <KeyValueParagraph
            item={t("places.form.emailLabel", "Email")}
            value={profile.email.trim() || empty}
          />
          <KeyValueParagraph
            item={t("places.form.websiteLabel", "Website")}
            value={profile.website.trim() || empty}
          />
          <KeyValueParagraph
            item={t("places.form.logoLabel", "Logo")}
            value={profile.logo.trim() || empty}
          />
          {WEEK_DAYS.map((day) => {
            const hours = profile.openingHours[day];
            return (
              <KeyValueParagraph
                key={day}
                item={day}
                value={
                  !hours
                    ? empty
                    : hours.closed
                      ? t("places.form.dayClosed", "Closed")
                      : `${hours.open ?? "—"} – ${hours.close ?? "—"}`
                }
              />
            );
          })}
          {hoursEntries.length === 0 && <p className="text-sm text-gray-400">{empty}</p>}
        </>
      ) : (
        <p className="text-sm text-gray-400">{empty}</p>
      )}
    </SectionCard>
  );
};

export default PreviewBusinessDetails;

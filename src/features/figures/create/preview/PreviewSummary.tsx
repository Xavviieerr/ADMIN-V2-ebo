"use client";

import React from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { KeyValueParagraph } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { previewOccupation } from "./labels";
import type { FigureBasicDraft } from "../../model/draft";

/** Sticky right-hand summary: photo plus the headline counts. */
const PreviewSummary = ({
  basic,
  sectionsCount,
  familyCount,
  timelineCount,
  linksCount,
  empty,
}: {
  basic: FigureBasicDraft;
  sectionsCount: number;
  familyCount: number;
  timelineCount: number;
  linksCount: number;
  empty: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col md:col-span-2 md:px-4 px-0 md:py-6 md:bg-gray-txt-100 rounded-md w-full h-fit md:sticky top-0 gap-5">
      <div className="w-full md:h-68 h-40 bg-secondary-bg rounded-md max-md:mb-5">
        <div className="relative w-full max-h-full h-full aspect-video max-md:border border-gray-50/50 border-dashed rounded-md">
          {basic.profilePhoto ? (
            <Image
              src={basic.profilePhoto}
              alt={basic.fullName}
              fill
              unoptimized
              className="object-contain rounded-md"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : (
            <div className="flex flex-col justify-center items-center gap-5 w-full h-full border border-gray-50/50 border-dashed rounded-md">
              <ImageOff size={28} strokeWidth={1.2} />
              <p>{t("figures.detail.noPhoto", "No photo")}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-gray-300">
          {t("figures.preview.summaryTitle", "Summary")}
        </p>
        <KeyValueParagraph item={t("figures.form.fullNameLabel", "Full name")} value={basic.fullName || empty} />
        <KeyValueParagraph item={t("figures.form.occupationLabel", "Occupation")} value={previewOccupation(basic.occupation, locale, empty)} />
        <KeyValueParagraph item={t("figures.stages.biography", "Biography")} value={`${sectionsCount} ${t("figures.form.sectionsCount", "sections")}`} />
        <KeyValueParagraph item={t("figures.stages.family", "Family")} value={`${familyCount} ${t("figures.form.membersCount", "members")}`} />
        <KeyValueParagraph item={t("figures.form.timelineTitle", "Timeline")} value={`${timelineCount} ${t("figures.form.eventsCount", "events")}`} />
        <KeyValueParagraph item={t("figures.form.linksTitle", "External links")} value={`${linksCount} ${t("figures.form.linksCount", "links")}`} />
      </div>
    </div>
  );
};

export default PreviewSummary;

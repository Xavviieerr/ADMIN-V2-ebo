"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import PreviewSection from "./PreviewSection";
import type { BiographySection } from "../../model/types";

const PreviewBiographySection = ({ sections }: { sections: BiographySection[] }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <PreviewSection title={t("figures.stages.biography", "Biography")} stage="biography">
      {sections.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("figures.detail.noBiography", "No biography yet")}
        </p>
      ) : (
        sections.map((section, index) => (
          <div
            key={section.id ?? index}
            className="flex flex-col gap-2 border border-white/10 rounded-md p-3"
          >
            <p className="font-medium">{section.title}</p>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{section.overview}</p>
            <div className="flex flex-col gap-1 list-disc list-inside">
              {(section.entries ?? []).map((entry, entryIndex) => (
                <div key={entry.id ?? entryIndex} className="text-sm text-gray-300">
                  {entry.title} — {entry.content}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </PreviewSection>
  );
};

export default PreviewBiographySection;

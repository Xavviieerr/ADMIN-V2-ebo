"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import PreviewSection from "./PreviewSection";
import type { FigureExternalLink } from "../../model/types";

const PreviewLinksSection = ({
  links,
  empty,
}: {
  links: FigureExternalLink[];
  empty: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <PreviewSection
      title={t("figures.form.linksTitle", "External links")}
      stage="timelineLinks"
    >
      {links.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("figures.detail.noLinks", "No external links yet")}
        </p>
      ) : (
        links.map((link, index) => (
          <div
            key={link.id ?? index}
            className="flex flex-col gap-1 border border-white/10 rounded-md p-3"
          >
            <p className="font-medium">{link.title}</p>
            <p className="text-sm text-gray-300">{link.url ?? empty}</p>
          </div>
        ))
      )}
    </PreviewSection>
  );
};

export default PreviewLinksSection;

"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { stageHref, type FigureStageStep } from "../stage-nav";

/**
 * One preview card: yellow-dot heading plus an "Edit Details" link that jumps
 * back to the stage which owns the data.
 */
const PreviewSection = ({
  title,
  stage,
  children,
}: {
  title: string;
  stage: FigureStageStep;
  children: React.ReactNode;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section className="flex flex-col px-8 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-base font-medium">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-yellow-600 shrink-0" />
          <h2 className="text-white">{title}</h2>
        </div>
        <Link
          href={stageHref(stage)}
          className="text-sm underline text-gray-300 hover:text-white shrink-0"
        >
          {t("figures.stages.editDetails", "Edit Details")}
        </Link>
      </div>

      <div className="flex flex-col gap-4 w-full mt-2">{children}</div>
    </section>
  );
};

export default PreviewSection;

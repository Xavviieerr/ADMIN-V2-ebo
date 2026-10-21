"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import PreviewSection from "./PreviewSection";
import type { TimelineEvent } from "../../model/types";

const PreviewTimelineSection = ({ timeline }: { timeline: TimelineEvent[] }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <PreviewSection
      title={t("figures.form.timelineTitle", "Timeline")}
      stage="timelineLinks"
    >
      {timeline.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("figures.detail.noTimeline", "No timeline events yet")}
        </p>
      ) : (
        timeline.map((event, index) => (
          <div
            key={event.id ?? index}
            className="flex flex-col gap-1 border border-white/10 rounded-md p-3"
          >
            <p className="font-medium">{event.title}</p>
            <p className="text-sm text-gray-300">{event.year}</p>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{event.description}</p>
          </div>
        ))
      )}
    </PreviewSection>
  );
};

export default PreviewTimelineSection;

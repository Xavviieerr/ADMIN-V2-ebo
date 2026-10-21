"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import StageHeader from "./stage-header";
import TimelineSection from "./timeline-links/timeline-section";
import ExternalLinksSection from "./timeline-links/external-links-section";
import { stageHref } from "./stage-nav";

const TimelineLinksStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <>
      {stage === "timelineLinks" && (
        <div className="dark-box w-full">
          <StageHeader
            titleKey="figures.stages.timelineLinks"
            titleFallback="Timeline & Links"
            hintKey="figures.form.timelineHint"
            hintFallback="Dated milestones in their life, oldest to newest."
            onDone={() => router.push(stageHref("preview"))}
          />

          <div className="flex flex-col gap-6 w-full mt-8">
            <TimelineSection />

            {/* External links */}
            <div className="h-px bg-white/10 w-full" />

            <p className="text-sm text-gray-400 -mb-2">
              {t(
                "figures.form.linksHint",
                "Sources and external links that back up the story.",
              )}
            </p>

            <ExternalLinksSection />
          </div>
        </div>
      )}
    </>
  );
};

export default TimelineLinksStage;

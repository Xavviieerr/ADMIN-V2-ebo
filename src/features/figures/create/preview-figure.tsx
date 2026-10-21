"use client";

import React from "react";
import { ErrorWidget, PermissionGate } from "@/features/shared";
import { CheckCheck, Loader2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddFigureDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import { useCreateFigure } from "./preview/useCreateFigure";
import PreviewBasicSection from "./preview/PreviewBasicSection";
import PreviewBiographySection from "./preview/PreviewBiographySection";
import PreviewFamilySection from "./preview/PreviewFamilySection";
import PreviewTimelineSection from "./preview/PreviewTimelineSection";
import PreviewLinksSection from "./preview/PreviewLinksSection";
import PreviewSummary from "./preview/PreviewSummary";

// Preview renders the exact submission payload mapped from the draft, so
// what the admin sees here is byte-for-byte what POST /figures receives.
// Draft-only fields no longer exist — every visible field is submitted.
const PreviewFigure = ({ stage }: { stage: string }) => {
  const { basic, sections, family, timeline, links } = useAddFigureDraft();
  const { loading, error, clearError, submit } = useCreateFigure();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (stage !== "preview") return null;

  const empty = t("figures.preview.noValue", "No information available");

  return (
    <div className="dark-box max-md:px-0 w-full">
      <div className="flex items-center justify-between gap-4 max-md:px-3 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("figures.form.previewTitle", "Preview Figure")}
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            {t("figures.form.previewHint", "Check every section below, then submit the figure.")}
          </p>
        </div>

        <div className="flex items-center gap-4 max-md:w-full max-md:flex-col">
          <ClearDraftButton className="secondary-btn px-5" />
          <PermissionGate permission="create_figure">
            <button
              disabled={loading}
              onClick={submit}
              className="flex items-center gap-2 px-5 md:py-3 py-2 bg-base-green text-white cursor-pointer font-medium text-base rounded-md transition-colors disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <CheckCheck size={18} />
                  <span>{t("figures.form.submitFigure", "Submit Figure")}</span>
                </>
              )}
            </button>
          </PermissionGate>
        </div>
      </div>

      <ErrorWidget message={error} action={clearError} />

      <div className="grid md:grid-cols-5 grid-cols-1 w-full gap-6 mt-8">
        <div className="flex flex-col md:col-span-3 max-md:order-1 gap-6 w-full">
          <PreviewBasicSection basic={basic} empty={empty} />
          <PreviewBiographySection sections={sections} />
          <PreviewFamilySection family={family} empty={empty} />
          <PreviewTimelineSection timeline={timeline} />
          <PreviewLinksSection links={links} empty={empty} />
        </div>

        <PreviewSummary
          basic={basic}
          sectionsCount={sections.length}
          familyCount={family.length}
          timelineCount={timeline.length}
          linksCount={links.length}
          empty={empty}
        />
      </div>
    </div>
  );
};

export default PreviewFigure;

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import SectionsEditor from "../components/SectionsEditor";
import { useAddCustomDraft } from "./context";
import { customStageHref, type CustomStage } from "./stage-nav";

export default function SectionsStage({ stage }: { stage: CustomStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    sections,
    errors,
    formError,
    addSection,
    removeSection,
    patchSection,
    addEntry,
    patchEntry,
    removeEntry,
    validateSections,
    clearFormError,
  } = useAddCustomDraft();

  if (stage !== "sections") return null;

  const handleDone = () => {
    if (validateSections()) router.push(customStageHref("preview"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-white font-medium text-lg">
          {t("customs.stages.sections", "Sections & Entries")}
        </h2>
        <button
          type="button"
          onClick={handleDone}
          className="primary-btn font-medium"
        >
          {t("customs.stages.done", "Done")}
        </button>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      <div className="mt-8">
        <SectionsEditor
          sections={sections}
          errors={errors.sections}
          onAddSection={addSection}
          onRemoveSection={removeSection}
          onPatchSection={patchSection}
          onAddEntry={addEntry}
          onPatchEntry={patchEntry}
          onRemoveEntry={removeEntry}
        />
      </div>
    </div>
  );
}

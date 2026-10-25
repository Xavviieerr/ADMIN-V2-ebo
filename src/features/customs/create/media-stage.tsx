"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import MediaFields from "../components/MediaFields";
import { useAddCustomDraft } from "./context";
import { customStageHref, type CustomStage } from "./stage-nav";

export default function MediaStage({ stage }: { stage: CustomStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    errors,
    formError,
    patchCore,
    validateMedia,
    clearFormError,
  } = useAddCustomDraft();

  if (stage !== "media") return null;

  const handleDone = () => {
    if (validateMedia()) router.push(customStageHref("sections"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-white font-medium text-lg">
          {t("customs.stages.media", "Media & Metadata")}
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
        <MediaFields core={core} errors={errors.core} patch={patchCore} />
      </div>
    </div>
  );
}

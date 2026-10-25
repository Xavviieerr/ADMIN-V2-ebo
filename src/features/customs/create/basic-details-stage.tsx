"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import BasicFields from "../components/BasicFields";
import { useAddCustomDraft } from "./context";
import { customStageHref, type CustomStage } from "./stage-nav";

export default function BasicDetailsStage({ stage }: { stage: CustomStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    errors,
    formError,
    patchCore,
    validateBasic,
    clearFormError,
  } = useAddCustomDraft();

  if (stage !== "basicDetails") return null;

  const handleDone = () => {
    if (validateBasic()) router.push(customStageHref("media"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-white font-medium text-lg">
          {t("customs.stages.basicDetails", "Basic Details")}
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
        <BasicFields core={core} errors={errors.core} patch={patchCore} />
      </div>
    </div>
  );
}

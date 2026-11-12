"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import FolktaleBasicFields from "../components/FolktaleBasicFields";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function DetailsStage({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    errors,
    formError,
    patchCore,
    validateDetails,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "details") return null;

  const handleDone = () => {
    if (validateDetails()) router.push(folktaleStageHref("illustrations"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.details", "Story identity")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.detailsHint",
              "Start with how the story is identified. You can change all of this later, including after approval.",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDone}
          className="primary-btn font-medium"
        >
          {t("folktales.stages.saveContinue", "Save & continue")}
        </button>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      <div className="mt-8">
        <FolktaleBasicFields core={core} errors={errors.core} patch={patchCore} />
      </div>
    </div>
  );
}

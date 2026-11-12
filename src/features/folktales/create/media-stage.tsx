"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import FolktaleMediaFields from "../components/FolktaleMediaFields";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function MediaStage({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { core, errors, formError, patchCore, validateMedia, clearFormError } =
    useAddFolktaleDraft();

  if (stage !== "media") return null;

  const handleDone = () => {
    if (validateMedia()) router.push(folktaleStageHref("characters"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.media", "Media & credits")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.mediaHint",
              "Add a cover, audio, tags and the people behind the recording. Every field here is optional.",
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
        <FolktaleMediaFields core={core} errors={errors.core} patch={patchCore} />
      </div>
    </div>
  );
}

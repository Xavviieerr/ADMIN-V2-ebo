"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import FolktaleStoryFields from "../components/FolktaleStoryFields";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function StoryStage({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    illustrations,
    errors,
    formError,
    patchCore,
    validateStory,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "story") return null;

  const handleDone = () => {
    if (validateStory()) router.push(folktaleStageHref("media"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.story", "The story")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.storyHint",
              "Write the full tale, then place the illustrations you created in the previous step.",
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
        <FolktaleStoryFields
          core={core}
          error={errors.body}
          patch={patchCore}
          illustrations={illustrations}
        />
      </div>
    </div>
  );
}

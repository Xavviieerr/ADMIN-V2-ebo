"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import IllustrationDraftFields from "../components/IllustrationDraftFields";
import { extractAnchors } from "../model/validation";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function IllustrationsStage({
  stage,
}: {
  stage: FolktaleStage;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    illustrations,
    errors,
    formError,
    addIllustration,
    patchIllustration,
    removeIllustration,
    validateContent,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "illustrations") return null;

  const handleDone = () => {
    if (validateContent()) router.push(folktaleStageHref("story"));
  };

  const placedAnchors = extractAnchors(core.body);

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.illustrations", "Illustrations")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.illustrationsHint",
              "Optional. Upload the artwork first; you will place each picture inside the story on the next step.",
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
          <button
            type="button"
            onClick={addIllustration}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addIllustration", "Add illustration")}
          </button>
          <button type="button" onClick={handleDone} className="primary-btn font-medium">
            {t("folktales.stages.saveContinue", "Save & continue")}
          </button>
        </div>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      <div className="mt-8 flex flex-col gap-4">
        {illustrations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
            {t(
              "folktales.form.noIllustrations",
              "No illustrations yet. Add one if the story should include artwork.",
            )}
          </div>
        ) : (
          illustrations.map((item, index) => (
            <IllustrationDraftFields
              key={item.key}
              item={item}
              index={index}
              error={errors.illustrations[item.key]}
              placed={placedAnchors.includes(item.anchorKey)}
              patch={(values) => patchIllustration(item.key, values)}
              remove={() => removeIllustration(item.key)}
            />
          ))
        )}
      </div>
    </div>
  );
}

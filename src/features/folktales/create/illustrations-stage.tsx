"use client";

import React from "react";
import { Plus } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import IllustrationDraftFields from "../components/IllustrationDraftFields";
import { extractAnchors } from "../model/validation";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function IllustrationsStage({
  stage,
}: {
  stage: FolktaleStage;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    illustrations,
    errors,
    addIllustration,
    patchIllustration,
    removeIllustration,
  } = useAddFolktaleDraft();

  if (stage !== "illustrations") return null;

  const placedAnchors = extractAnchors(core.body);

  return (
    <div className="rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={addIllustration}
          className="secondary-btn flex items-center justify-center gap-2 max-md:w-full"
        >
          <Plus size={16} />{" "}
          {t("folktales.form.addIllustration", "Add illustration")}
        </button>
      </div>

      <div className="flex flex-col gap-4">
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

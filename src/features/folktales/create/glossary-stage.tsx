"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import GlossaryDraftFields from "../components/GlossaryDraftFields";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function GlossaryStage({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    glossary,
    errors,
    formError,
    addGlossary,
    patchGlossary,
    removeGlossary,
    validateContent,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "glossary") return null;

  const handleDone = () => {
    if (validateContent()) router.push(folktaleStageHref("preview"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.glossary", "Glossary")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.glossaryHint",
              "Optional. Explain local words and names so readers outside the community can follow the story.",
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
          <button
            type="button"
            onClick={addGlossary}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addGlossary", "Add glossary term")}
          </button>
          <button type="button" onClick={handleDone} className="primary-btn font-medium">
            {t("folktales.stages.saveContinue", "Save & continue")}
          </button>
        </div>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      <div className="mt-8 flex flex-col gap-4">
        {glossary.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
            {t(
              "folktales.form.noGlossary",
              "No glossary terms yet. Add any word a general reader would need explained.",
            )}
          </div>
        ) : (
          glossary.map((item, index) => (
            <GlossaryDraftFields
              key={item.key}
              item={item}
              index={index}
              error={errors.glossary[item.key]}
              patch={(values) => patchGlossary(item.key, values)}
              remove={() => removeGlossary(item.key)}
            />
          ))
        )}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import CharacterDraftFields from "../components/CharacterDraftFields";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

export default function CharactersStage({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    characters,
    errors,
    formError,
    addCharacter,
    patchCharacter,
    removeCharacter,
    validateContent,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "characters") return null;

  const handleDone = () => {
    if (validateContent()) router.push(folktaleStageHref("glossary"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.characters", "Characters")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.charactersHint",
              "Optional. Introduce the people and animals who drive the plot. Name and role are required for each character you add.",
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
          <button
            type="button"
            onClick={addCharacter}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addCharacter", "Add character")}
          </button>
          <button type="button" onClick={handleDone} className="primary-btn font-medium">
            {t("folktales.stages.saveContinue", "Save & continue")}
          </button>
        </div>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      <div className="mt-8 flex flex-col gap-4">
        {characters.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
            {t(
              "folktales.form.noCharacters",
              "No characters yet. Add the key figures if they need a cast list.",
            )}
          </div>
        ) : (
          characters.map((item, index) => (
            <CharacterDraftFields
              key={item.key}
              item={item}
              index={index}
              error={errors.characters[item.key]}
              patch={(values) => patchCharacter(item.key, values)}
              remove={() => removeCharacter(item.key)}
            />
          ))
        )}
      </div>
    </div>
  );
}

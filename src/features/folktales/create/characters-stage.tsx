"use client";

import React from "react";
import { Plus } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import CharacterDraftFields from "../components/CharacterDraftFields";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function CharactersStage({ stage }: { stage: FolktaleStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    characters,
    errors,
    addCharacter,
    patchCharacter,
    removeCharacter,
  } = useAddFolktaleDraft();

  if (stage !== "characters") return null;

  return (
    <div className="rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={addCharacter}
          className="secondary-btn flex items-center justify-center gap-2 max-md:w-full"
        >
          <Plus size={16} />{" "}
          {t("folktales.form.addCharacter", "Add character")}
        </button>
      </div>

      <div className="flex flex-col gap-4">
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

"use client";

import React from "react";
import { Plus } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import GlossaryDraftFields from "../components/GlossaryDraftFields";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function GlossaryStage({ stage }: { stage: FolktaleStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { glossary, errors, addGlossary, patchGlossary, removeGlossary } =
    useAddFolktaleDraft();

  if (stage !== "glossary") return null;

  return (
    <div className="rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={addGlossary}
          className="secondary-btn flex items-center justify-center gap-2 max-md:w-full"
        >
          <Plus size={16} />{" "}
          {t("folktales.form.addGlossary", "Add glossary term")}
        </button>
      </div>

      <div className="flex flex-col gap-4">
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

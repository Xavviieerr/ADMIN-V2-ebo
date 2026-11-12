"use client";

import React from "react";
import { BaseInput } from "@/features/shared";
import { Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { GlossaryDraft } from "../model/payload";
import GlossaryWordPicker from "./GlossaryWordPicker";

export default function GlossaryDraftFields({
  item,
  index,
  error,
  patch,
  remove,
}: {
  item: GlossaryDraft;
  index: number;
  error?: string;
  patch: (values: Partial<GlossaryDraft>) => void;
  remove: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h4 className="font-medium">
          {t("folktales.form.glossaryNumber", "Glossary term")} {index + 1}
        </h4>
        <button
          type="button"
          onClick={remove}
          className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1"
        >
          <Trash2 size={15} /> {t("common.delete", "Delete")}
        </button>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.glossaryTerm", "Term *")}
            value={item.term}
            setValue={(value) => patch({ term: String(value) })}
            placeholder={t("folktales.form.glossaryTermPlaceholder", "e.g. Ogbanje")}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.glossaryTermHint",
              "The word or phrase a reader might not know. Keep it exactly as it appears in the story.",
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.glossaryPronunciation", "Pronunciation *")}
            value={item.pronunciation}
            setValue={(value) => patch({ pronunciation: String(value) })}
            placeholder={t(
              "folktales.form.glossaryPronunciationPlaceholder",
              "e.g. oh-gbahn-jay",
            )}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.glossaryPronunciationHint",
              "Write it the way an English speaker would sound it out.",
            )}
          </p>
        </div>

        <div className="md:col-span-2">
          <GlossaryWordPicker
            value={item.linkedWordId}
            label={item.linkedWordLabel}
            error={error}
            onChange={(word) =>
              patch({
                linkedWordId: word?.id ?? "",
                linkedWordLabel: word?.label ?? "",
              })
            }
          />
        </div>
      </div>
    </div>
  );
}

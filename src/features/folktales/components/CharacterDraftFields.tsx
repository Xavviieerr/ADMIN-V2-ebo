"use client";

import React from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  FOLKTALE_CHARACTER_ROLE_OPTIONS,
  type FilterOption,
} from "../model/constants";
import type { CharacterDraft } from "../model/payload";
import { FolktaleImageField } from "./FolktaleMedia";
import FormFieldError from "./FormFieldError";

const ROLE_DESCRIPTIONS: Record<string, string> = {
  protagonist:
    "The character the story follows and roots for. Usually one per tale.",
  antagonist:
    "The character who creates the central obstacle, opponent or danger.",
  supporting:
    "A named character who helps or complicates the protagonist’s path.",
  minor: "A brief but named presence, such as a messenger or neighbour.",
  other: "A role that does not fit the categories above.",
};

export default function CharacterDraftFields({
  item,
  index,
  error,
  patch,
  remove,
}: {
  item: CharacterDraft;
  index: number;
  error?: string;
  patch: (values: Partial<CharacterDraft>) => void;
  remove: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const roleOption = FOLKTALE_CHARACTER_ROLE_OPTIONS.find(
    (option: FilterOption) => option.value === item.role,
  );

  return (
    <div className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h4 className="font-medium">
          {t("folktales.form.characterNumber", "Character")} {index + 1}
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
            label={t("folktales.form.characterName", "Name *")}
            value={item.name}
            setValue={(value) => patch({ name: String(value) })}
            placeholder={t("folktales.form.characterNamePlaceholder", "e.g. Tortoise")}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.characterNameHint",
              "Use the name as it appears in the story. Add the local name in the next field.",
            )}
          </p>
          <FormFieldError message={error} />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.characterLocalName", "Local name")}
            value={item.localName}
            setValue={(value) => patch({ localName: String(value) })}
            placeholder={t("folktales.form.characterLocalNamePlaceholder", "e.g. Ikpan")}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.characterLocalNameHint",
              "Optional. Helps readers recognise the character in the Urhobo version.",
            )}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={`character-role-${item.key}`}>
            {t("folktales.form.characterRole", "Role *")}
          </label>
          <select
            id={`character-role-${item.key}`}
            className="input"
            value={item.role}
            onChange={(event) => patch({ role: event.target.value })}
          >
            <option value="">
              {t("folktales.form.selectCharacterRole", "Select a role")}
            </option>
            {FOLKTALE_CHARACTER_ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey ?? option.value, option.label)}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-400">
            {roleOption
              ? t(
                  `folktales.roles.${roleOption.value}Description`,
                  ROLE_DESCRIPTIONS[roleOption.value] ?? "",
                )
              : t(
                  "folktales.form.characterRoleHint",
                  "Required. Pick the part this character plays in the plot.",
                )}
          </p>
        </div>

        <FolktaleImageField
          label={t("folktales.form.characterImage", "Portrait")}
          hint={t(
            "folktales.form.characterImageHint",
            "Optional. A square portrait keeps the character cards tidy.",
          )}
          value={item.image}
          onChange={(url) => patch({ image: url })}
          aspect="square"
        />

        <div className="flex flex-col gap-2 md:col-span-2">
          <BaseTextArea
            label={t("folktales.form.characterDescription", "Description")}
            value={item.description}
            setValue={(value) => patch({ description: value })}
            placeholder={t(
              "folktales.form.characterDescriptionPlaceholder",
              "What they want, what they do, and how they change",
            )}
            rows={3}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.characterDescriptionHint",
              "Optional. Avoid revealing the ending; focus on personality and motive.",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

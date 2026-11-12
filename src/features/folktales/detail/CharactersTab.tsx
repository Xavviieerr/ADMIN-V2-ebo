"use client";

import React, { useState } from "react";
import { Loader, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getFolktalesErrorMessage } from "../api/errors";
import {
  buildCharacterCreatePayload,
  buildCharacterUpdatePayload,
  characterFieldsFrom,
  emptyCharacterDraft,
  type CharacterFields,
} from "../model/payload";
import type { FolktaleCharacter, FolktaleDetail } from "../model/types";
import {
  FOLKTALE_CHARACTER_ROLE_OPTIONS,
  isFolktaleContentLocked,
} from "../model/constants";
import { FOLKTALE_VALIDATION_EN, validateCharacter } from "../model/validation";
import type { FolktaleSectionsController } from "../hooks/useFolktaleSections";
import { FolktaleImageField } from "../components/FolktaleMedia";
import FormFieldError from "../components/FormFieldError";

function CharacterForm({
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial?: CharacterFields;
  submitLabel: string;
  onSave: (initial: CharacterFields | null, fields: CharacterFields) => Promise<void>;
  onCancel: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [fields, setFields] = useState<CharacterFields>(() => {
    if (initial) return initial;
    const draft = emptyCharacterDraft();
    return {
      name: draft.name,
      localName: draft.localName,
      role: draft.role,
      description: draft.description,
      image: draft.image,
    };
  });
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const patch = (values: Partial<CharacterFields>) => {
    setFields((current) => ({ ...current, ...values }));
    setError(undefined);
  };

  const handleSave = async () => {
    const key = validateCharacter(fields.name, fields.role);
    if (key) {
      setError(key);
      toast.error(t(key, FOLKTALE_VALIDATION_EN[key] ?? key));
      return;
    }
    setSaving(true);
    try {
      await onSave(initial ?? null, fields);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/15 bg-gray-txt-100 p-4 flex flex-col gap-4">
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.characterName", "Name *")}
            value={fields.name}
            setValue={(value) => patch({ name: String(value) })}
            placeholder={t("folktales.form.characterNamePlaceholder", "e.g. Tortoise")}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.characterNameHint",
              "Use the name as it appears in the story.",
            )}
          </p>
          <FormFieldError message={error} />
        </div>

        <BaseInput
          label={t("folktales.form.characterLocalName", "Local name")}
          value={fields.localName}
          setValue={(value) => patch({ localName: String(value) })}
          placeholder={t("folktales.form.characterLocalNamePlaceholder", "e.g. Ikpan")}
        />

        <div className="flex flex-col gap-2">
          <label htmlFor="folktale-character-role">
            {t("folktales.form.characterRole", "Role *")}
          </label>
          <select
            id="folktale-character-role"
            className="input"
            value={fields.role}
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
            {t(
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
          value={fields.image}
          onChange={(url) => patch({ image: url })}
          aspect="square"
        />

        <div className="md:col-span-2">
          <BaseTextArea
            label={t("folktales.form.characterDescription", "Description")}
            value={fields.description}
            setValue={(value) => patch({ description: value })}
            placeholder={t(
              "folktales.form.characterDescriptionPlaceholder",
              "What they want, what they do, and how they change",
            )}
            rows={3}
          />
        </div>
      </div>

      <div className="flex items-center gap-3 max-sm:flex-col">
        <button type="button" onClick={onCancel} className="secondary-btn">
          {t("common.cancel", "Cancel")}
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="primary-btn flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader size={16} className="animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </div>
  );
}

function roleLabel(
  role: string,
  t: (key: string, fallback?: string) => string,
): string {
  const option = FOLKTALE_CHARACTER_ROLE_OPTIONS.find((item) => item.value === role);
  return option ? t(option.labelKey ?? role, option.label) : role || "—";
}

const CharactersTab = ({
  data,
  controller,
  canEdit,
}: {
  data: FolktaleDetail;
  controller: FolktaleSectionsController;
  canEdit: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const locked = !canEdit || isFolktaleContentLocked(data.status);
  const items = [...data.characters].sort((a, b) => a.order - b.order);

  const saveNew = async (
    _initial: CharacterFields | null,
    fields: CharacterFields,
  ) => {
    try {
      await controller.addCharacter(
        buildCharacterCreatePayload(fields, items.length + 1),
      );
      toast.success(t("folktales.detail.characterAdded", "Character added"));
      setAdding(false);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.characterAddFailed", "Failed to add character"),
        ),
      );
    }
  };

  const saveExisting = async (
    character: FolktaleCharacter,
    initial: CharacterFields | null,
    fields: CharacterFields,
  ) => {
    if (!initial) return;
    try {
      const payload = buildCharacterUpdatePayload(initial, fields);
      if (Object.keys(payload).length === 0) {
        toast.info(t("folktales.form.noChanges", "No changes to save"));
        return;
      }
      await controller.updateCharacter(character.id, payload);
      toast.success(t("folktales.detail.characterUpdated", "Character updated"));
      setEditingId(null);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.characterUpdateFailed", "Failed to update character"),
        ),
      );
    }
  };

  /**
   * Delete UI is intentionally disabled until the backend route is fixed.
   * `controller.removeCharacter` is ready; uncomment the button in the card
   * below and this handler to enable it.
   */
  // const handleDelete = async (character: FolktaleCharacter) => {
  //   try {
  //     await controller.removeCharacter(character.id);
  //     toast.success(t("folktales.detail.characterDeleted", "Character deleted"));
  //   } catch (error) {
  //     toast.error(
  //       getFolktalesErrorMessage(
  //         error,
  //         t("folktales.detail.characterDeleteFailed", "Failed to delete character"),
  //       ),
  //     );
  //   }
  // };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="font-medium text-lg">
            {t("folktales.detail.charactersHeading", "Characters")} ({items.length})
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.detail.charactersHint",
              "The cast of the story.",
            )}
          </p>
        </div>
        {!locked && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addCharacter", "Add character")}
          </button>
        )}
      </div>

      {locked && (
        <p className="text-xs text-[#ffe6b0]">
          {t(
            "folktales.detail.charactersLocked",
            "Characters cannot be changed while this folktale is approved or archived.",
          )}
        </p>
      )}

      {adding && (
        <CharacterForm
          submitLabel={t("folktales.form.addCharacter", "Add character")}
          onSave={saveNew}
          onCancel={() => setAdding(false)}
        />
      )}

      {items.length === 0 && !adding ? (
        <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
          {t("folktales.detail.noCharacters", "No characters attached yet.")}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
          {items.map((item) =>
            editingId === item.id ? (
              <div key={item.id} className="md:col-span-2">
                <CharacterForm
                  initial={characterFieldsFrom(item)}
                  submitLabel={t("folktales.form.saveChanges", "Save changes")}
                  onSave={(initial, fields) => saveExisting(item, initial, fields)}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex gap-4"
              >
                <div className="h-20 w-20 shrink-0 rounded-md overflow-hidden bg-black/30 flex items-center justify-center">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl text-gray-500">
                      {item.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <p className="font-medium truncate">{item.name}</p>
                  {item.localName && (
                    <p className="text-xs text-gray-400">{item.localName}</p>
                  )}
                  <p className="text-xs text-foreground-50">{roleLabel(item.role, t)}</p>
                  {item.description && (
                    <p className="text-xs text-gray-300 line-clamp-3">{item.description}</p>
                  )}
                </div>

                {!locked && (
                  <button
                    type="button"
                    onClick={() => setEditingId(item.id)}
                    className="text-sm text-gray-200 hover:text-white flex items-center gap-1 shrink-0 h-fit"
                  >
                    <Pencil size={15} /> {t("common.edit", "Edit")}
                  </button>
                )}
                {/* Delete button intentionally commented out until the backend
                    character delete route is fixed. See handleDelete above.
                {!locked && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1 shrink-0 h-fit"
                  >
                    <Trash2 size={15} /> {t("common.delete", "Delete")}
                  </button>
                )}
                */}
              </div>
            ),
          )}
        </div>
      )}
    </section>
  );
};

export default CharactersTab;

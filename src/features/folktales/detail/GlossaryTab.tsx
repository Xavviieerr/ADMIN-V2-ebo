"use client";

import React, { useState } from "react";
import { Loader, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { BaseInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getFolktalesErrorMessage } from "../api/errors";
import {
  buildGlossaryCreatePayload,
  buildGlossaryUpdatePayload,
  emptyGlossaryDraft,
  glossaryFieldsFrom,
  type GlossaryFields,
} from "../model/payload";
import type { FolktaleDetail, FolktaleGlossaryTerm } from "../model/types";
import { isFolktaleContentLocked } from "../model/constants";
import {
  FOLKTALE_VALIDATION_EN,
  isFolktaleUuid,
  validateGlossaryTerm,
} from "../model/validation";
import type { FolktaleSectionsController } from "../hooks/useFolktaleSections";
import FormFieldError from "../components/FormFieldError";
import GlossaryWordPicker from "../components/GlossaryWordPicker";

function GlossaryForm({
  initial,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial?: GlossaryFields;
  submitLabel: string;
  onSave: (initial: GlossaryFields | null, fields: GlossaryFields) => Promise<void>;
  onCancel: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [fields, setFields] = useState<GlossaryFields>(() => {
    if (initial) return initial;
    const draft = emptyGlossaryDraft();
    return {
      term: draft.term,
      pronunciation: draft.pronunciation,
      linkedWordId: draft.linkedWordId,
      linkedWordLabel: draft.linkedWordLabel,
    };
  });
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const patch = (values: Partial<GlossaryFields>) => {
    setFields((current) => ({ ...current, ...values }));
    setError(undefined);
  };

  const handleSave = async () => {
    const key = validateGlossaryTerm(fields);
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
            label={t("folktales.form.glossaryTerm", "Term *")}
            value={fields.term}
            setValue={(value) => patch({ term: String(value) })}
            placeholder={t("folktales.form.glossaryTermPlaceholder", "e.g. Ogbanje")}
          />
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.glossaryTermHint",
              "The word or phrase a reader might not know. Keep it exactly as it appears in the story.",
            )}
          </p>
          <FormFieldError message={error} />
        </div>

        <div className="flex flex-col gap-2">
          <BaseInput
            label={t("folktales.form.glossaryPronunciation", "Pronunciation *")}
            value={fields.pronunciation}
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
            value={fields.linkedWordId}
            label={fields.linkedWordLabel}
            onChange={(word) =>
              patch({
                linkedWordId: word?.id ?? "",
                linkedWordLabel: word?.label ?? "",
              })
            }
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

const GlossaryTab = ({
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
  const items = [...data.glossary].sort((a, b) => a.order - b.order);

  const saveNew = async (
    _initial: GlossaryFields | null,
    fields: GlossaryFields,
  ) => {
    try {
      await controller.addGlossary(
        buildGlossaryCreatePayload(fields, items.length + 1),
      );
      toast.success(t("folktales.detail.glossaryAdded", "Glossary term added"));
      setAdding(false);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.glossaryAddFailed", "Failed to add glossary term"),
        ),
      );
    }
  };

  const saveExisting = async (
    term: FolktaleGlossaryTerm,
    initial: GlossaryFields | null,
    fields: GlossaryFields,
  ) => {
    if (!initial) return;
    try {
      const payload = buildGlossaryUpdatePayload(initial, fields);
      if (Object.keys(payload).length === 0) {
        toast.info(t("folktales.form.noChanges", "No changes to save"));
        return;
      }
      await controller.updateGlossary(term.id, payload);
      toast.success(t("folktales.detail.glossaryUpdated", "Glossary term updated"));
      setEditingId(null);
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.glossaryUpdateFailed", "Failed to update glossary term"),
        ),
      );
    }
  };

  /**
   * Delete UI is intentionally disabled until the backend route is fixed.
   * `controller.removeGlossary` is ready; uncomment the button in the card
   * below and this handler to enable it.
   */
  // const handleDelete = async (term: FolktaleGlossaryTerm) => {
  //   try {
  //     await controller.removeGlossary(term.id);
  //     toast.success(t("folktales.detail.glossaryDeleted", "Glossary term deleted"));
  //   } catch (error) {
  //     toast.error(
  //       getFolktalesErrorMessage(
  //         error,
  //         t("folktales.detail.glossaryDeleteFailed", "Failed to delete glossary term"),
  //       ),
  //     );
  //   }
  // };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="font-medium text-lg">
            {t("folktales.detail.glossaryHeading", "Glossary")} ({items.length})
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.detail.glossaryHint",
              "Local words and names explained for readers. Keep each definition short enough to read in a popover.",
            )}
          </p>
        </div>
        {!locked && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} /> {t("folktales.form.addGlossary", "Add glossary term")}
          </button>
        )}
      </div>

      {locked && (
        <p className="text-xs text-[#ffe6b0]">
          {t(
            "folktales.detail.glossaryLocked",
            "Glossary terms cannot be changed while this folktale is approved or archived.",
          )}
        </p>
      )}

      {adding && (
        <GlossaryForm
          submitLabel={t("folktales.form.addGlossary", "Add glossary term")}
          onSave={saveNew}
          onCancel={() => setAdding(false)}
        />
      )}

      {items.length === 0 && !adding ? (
        <div className="rounded-lg border border-dashed border-white/20 p-8 text-center text-sm text-gray-400">
          {t("folktales.detail.noGlossary", "No glossary terms attached yet.")}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) =>
            editingId === item.id ? (
              <GlossaryForm
                key={item.id}
                initial={glossaryFieldsFrom(item)}
                submitLabel={t("folktales.form.saveChanges", "Save changes")}
                onSave={(initial, fields) => saveExisting(item, initial, fields)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div
                key={item.id}
                className="rounded-lg border border-white/10 bg-gray-txt-100 p-4 flex gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <p className="font-medium">{item.term}</p>
                    {item.pronunciation && (
                      <span className="text-xs text-gray-400">
                        {item.pronunciation}
                      </span>
                    )}
                  </div>
                  {(item.definition ||
                    (item.linkedWordId && !isFolktaleUuid(item.linkedWordId))) && (
                    <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">
                      {item.definition ||
                        (isFolktaleUuid(item.linkedWordId)
                          ? ""
                          : item.linkedWordId)}
                    </p>
                  )}
                  {!item.definition && isFolktaleUuid(item.linkedWordId) && (
                    <p className="text-xs text-gray-400 mt-1">
                      {t(
                        "folktales.detail.linkedDictionaryWord",
                        "Linked to a dictionary word",
                      )}
                    </p>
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
                    glossary delete route is fixed. See handleDelete above.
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

export default GlossaryTab;

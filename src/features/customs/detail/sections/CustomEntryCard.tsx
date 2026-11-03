"use client";

import React, { useState } from "react";
import { Loader, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getCustomsErrorMessage } from "../../api/errors";
import type { EntryFields } from "../../model/payload";
import {
  buildEntryUpdatePayload,
  entryFieldsFrom,
  hasPayloadKeys,
} from "../../model/payload";
import { validateEntry } from "../../model/validation";
import type { CustomEntry } from "../../model/types";
import type { SectionEditorController } from "../../hooks/useSectionEditor";
import FormFieldError from "../../components/FormFieldError";
import { CustomsGalleryField } from "../../components/CustomsMedia";

export default function CustomEntryCard({
  sectionId,
  entry,
  entryIndex,
  editor,
  canEdit,
}: {
  sectionId: string;
  entry: CustomEntry;
  entryIndex: number;
  editor: SectionEditorController;
  canEdit: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState<EntryFields>(() => entryFieldsFrom(entry));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const startEditing = () => {
    setFields(entryFieldsFrom(entry));
    setError("");
    setEditing(true);
  };

  const save = async () => {
    const validation = validateEntry(fields.title, fields.content);
    if (validation) {
      setError(validation);
      return;
    }

    const payload = buildEntryUpdatePayload(entryFieldsFrom(entry), fields);
    if (!hasPayloadKeys(payload)) {
      setEditing(false);
      return;
    }

    setError("");
    setSaving(true);
    try {
      await editor.updateEntry(sectionId, entry.id, payload);
      setEditing(false);
      toast.success(t("customs.form.entrySaved", "Entry saved"));
    } catch (cause) {
      setError(
        getCustomsErrorMessage(
          cause,
          t("customs.form.entrySaveFailed", "Failed to save entry"),
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setError("");
    setSaving(true);
    try {
      await editor.removeEntry(sectionId, entry.id);
      toast.success(t("customs.form.entryDeleted", "Entry deleted"));
    } catch (cause) {
      setError(
        getCustomsErrorMessage(
          cause,
          t("customs.form.entryDeleteFailed", "Failed to delete entry"),
        ),
      );
      setConfirmingDelete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="rounded-md border border-white/10 p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="text-xs text-gray-500 mt-1 shrink-0">
            {entryIndex + 1}.
          </span>
          <h3 className="font-medium break-words">
            {entry.title || t("customs.detail.entry", "Entry")}
          </h3>
        </div>

        {canEdit && !editing && !confirmingDelete && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={startEditing}
              className="text-sm text-gray-300 hover:text-white flex items-center gap-1"
            >
              <Pencil size={14} />
              {t("common.edit", "Edit")}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1"
            >
              <Trash2 size={14} />
              {t("common.delete", "Delete")}
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="flex flex-col gap-4">
          <BaseInput
            label={t("customs.form.entryTitle", "Entry title")}
            value={fields.title}
            setValue={(value) =>
              setFields((current) => ({ ...current, title: String(value) }))
            }
            placeholder={t(
              "customs.form.entryTitlePlaceholder",
              "e.g. The Opening Ceremony",
            )}
          />
          <BaseTextArea
            label={t("customs.form.entryContent", "Entry content")}
            value={fields.content}
            setValue={(value) =>
              setFields((current) => ({ ...current, content: value }))
            }
            placeholder={t(
              "customs.form.entryContentPlaceholder",
              "e.g. The festival begins with the eldest man...",
            )}
            rows={8}
          />
          <CustomsGalleryField
            label={t("customs.form.entryPhotos", "Entry photos")}
            values={fields.photos}
            onChange={(photos) =>
              setFields((current) => ({ ...current, photos }))
            }
          />

          <FormFieldError message={error} />

          <div className="flex max-sm:flex-col gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={saving}
              className="secondary-btn"
            >
              {t("common.cancel", "Cancel")}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader className="animate-spin" size={14} />}
              {t("customs.form.saveEntry", "Save entry")}
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-300 whitespace-pre-wrap">
            {entry.content}
          </p>
          {(entry.photos ?? []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(entry.photos ?? []).map((url, index) => (
                <a
                  key={`${url}-${index}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="h-20 w-20 rounded-md overflow-hidden bg-secondary-bg/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${entry.title} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </a>
              ))}
            </div>
          )}
          <FormFieldError message={error} />
        </>
      )}

      {confirmingDelete && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2">
          <p className="text-sm text-red-200">
            {t(
              "customs.form.confirmDeleteEntry",
              "Delete this entry? This cannot be undone.",
            )}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={saving}
              className="secondary-btn py-1.5 px-3 text-sm"
            >
              {t("common.cancel", "Cancel")}
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={saving}
              className="primary-btn py-1.5 px-3 text-sm flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader className="animate-spin" size={14} />}
              {t("customs.form.deleteEntry", "Delete entry")}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

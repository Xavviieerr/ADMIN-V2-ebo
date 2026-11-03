"use client";

import React, { useState } from "react";
import { Loader, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getCustomsErrorMessage } from "../../api/errors";
import type { SectionFields } from "../../model/payload";
import {
  buildEntryCreatePayload,
  buildSectionUpdatePayload,
  hasPayloadKeys,
  sectionFieldsFrom,
} from "../../model/payload";
import { validateSectionTitle } from "../../model/validation";
import type { CustomSection } from "../../model/types";
import type { SectionEditorController } from "../../hooks/useSectionEditor";
import FormFieldError from "../../components/FormFieldError";
import AddEntryForm from "./AddEntryForm";
import CustomEntryCard from "./CustomEntryCard";

export default function CustomSectionCard({
  section,
  sectionIndex,
  editor,
  canEdit,
}: {
  section: CustomSection;
  sectionIndex: number;
  editor: SectionEditorController;
  canEdit: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [editing, setEditing] = useState(false);
  const [fields, setFields] = useState<SectionFields>(() =>
    sectionFieldsFrom(section),
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [addingEntry, setAddingEntry] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const entries = [...(section.entries ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );

  const startEditing = () => {
    setFields(sectionFieldsFrom(section));
    setError("");
    setEditing(true);
  };

  const save = async () => {
    const validation = validateSectionTitle(fields.title);
    if (validation) {
      setError(validation);
      return;
    }

    const payload = buildSectionUpdatePayload(
      sectionFieldsFrom(section),
      fields,
    );
    if (!hasPayloadKeys(payload)) {
      setEditing(false);
      return;
    }

    setError("");
    setSaving(true);
    try {
      await editor.updateSection(section.id, payload);
      setEditing(false);
      toast.success(t("customs.form.sectionSaved", "Section saved"));
    } catch (cause) {
      setError(
        getCustomsErrorMessage(
          cause,
          t("customs.form.sectionSaveFailed", "Failed to save section"),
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
      await editor.removeSection(section.id);
      toast.success(t("customs.form.sectionDeleted", "Section deleted"));
    } catch (cause) {
      setError(
        getCustomsErrorMessage(
          cause,
          t("customs.form.sectionDeleteFailed", "Failed to delete section"),
        ),
      );
      setConfirmingDelete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-gray-txt-100 rounded-md px-4 md:px-8 py-6 flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-medium break-words">
              {section.title ||
                `${t("customs.detail.section", "Section")} ${
                  sectionIndex + 1
                }`}
            </h2>
            {section.overview && !editing && (
              <p className="text-sm text-gray-300 whitespace-pre-wrap mt-1">
                {section.overview}
              </p>
            )}
          </div>

          {canEdit && !editing && !confirmingDelete && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={startEditing}
                className="text-sm text-gray-300 hover:text-white flex items-center gap-1"
              >
                <Pencil size={14} />
                {t("customs.form.editSection", "Edit section")}
              </button>
              <button
                type="button"
                onClick={() => setAddingEntry(true)}
                className="text-sm text-base-green hover:text-green-200 flex items-center gap-1"
              >
                <Plus size={14} />
                {t("customs.form.addEntry", "Add entry")}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="text-sm text-red-300 hover:text-red-200 flex items-center gap-1"
              >
                <Trash2 size={14} />
                {t("customs.form.deleteSection", "Delete section")}
              </button>
            </div>
          )}
        </div>

        {editing && (
          <div className="flex flex-col gap-4 rounded-md border border-white/10 bg-[#1E1E1E] p-4">
            <BaseInput
              label={t("customs.form.sectionTitle", "Section title")}
              value={fields.title}
              setValue={(value) =>
                setFields((current) => ({ ...current, title: String(value) }))
              }
              placeholder={t(
                "customs.form.sectionTitlePlaceholder",
                "e.g. How It Is Performed",
              )}
            />
            <BaseTextArea
              label={t("customs.form.sectionOverview", "Section overview")}
              value={fields.overview}
              setValue={(value) =>
                setFields((current) => ({ ...current, overview: value }))
              }
              placeholder={t(
                "customs.form.sectionOverviewPlaceholder",
                "Describe how this section is performed, who takes part, and what it means.",
              )}
              rows={5}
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
                {t("customs.form.saveSection", "Save section")}
              </button>
            </div>
          </div>
        )}

        {confirmingDelete && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2">
            <p className="text-sm text-red-200">
              {t(
                "customs.form.confirmDeleteSection",
                "Delete this section and all of its entries? This cannot be undone.",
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
                {t("customs.form.deleteSection", "Delete section")}
              </button>
            </div>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-gray-400">
          {t("customs.detail.noEntries", "No entries in this section.")}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {entries.map((entry, entryIndex) => (
            <CustomEntryCard
              key={entry.id}
              sectionId={section.id}
              entry={entry}
              entryIndex={entryIndex}
              editor={editor}
              canEdit={canEdit}
            />
          ))}
        </div>
      )}

      {canEdit && addingEntry && (
        <AddEntryForm
          onCancel={() => setAddingEntry(false)}
          onSave={async (entryFields) => {
            await editor.addEntry(
              section.id,
              buildEntryCreatePayload(entryFields),
            );
            setAddingEntry(false);
            toast.success(t("customs.form.entryAdded", "Entry added"));
          }}
        />
      )}
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getCustomsErrorMessage } from "../../api/errors";
import type { EntryFields } from "../../model/payload";
import { validateEntry } from "../../model/validation";
import FormFieldError from "../../components/FormFieldError";
import { CustomsGalleryField } from "../../components/CustomsMedia";

export default function AddEntryForm({
  onSave,
  onCancel,
}: {
  onSave: (fields: EntryFields) => Promise<void>;
  onCancel: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [fields, setFields] = useState<EntryFields>({
    title: "",
    content: "",
    photos: [],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const validation = validateEntry(fields.title, fields.content);
    if (validation) {
      setError(validation);
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave(fields);
    } catch (cause) {
      setError(
        getCustomsErrorMessage(
          cause,
          t("customs.form.entryAddFailed", "Failed to add entry"),
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-md border border-white/10 bg-[#252525] p-4 flex flex-col gap-4">
      <h4 className="font-medium">{t("customs.form.addEntryTitle", "Add entry")}</h4>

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
          onClick={onCancel}
          disabled={saving}
          className="secondary-btn"
        >
          {t("common.cancel", "Cancel")}
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="primary-btn font-medium disabled:opacity-50"
        >
          {saving
            ? t("common.saving", "Saving...")
            : t("customs.form.createEntry", "Create entry")}
        </button>
      </div>
    </div>
  );
}

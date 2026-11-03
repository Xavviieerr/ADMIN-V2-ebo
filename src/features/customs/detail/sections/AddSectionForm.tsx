"use client";

import React, { useState } from "react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getCustomsErrorMessage } from "../../api/errors";
import type { SectionFields } from "../../model/payload";
import { validateSectionTitle } from "../../model/validation";
import FormFieldError from "../../components/FormFieldError";

export default function AddSectionForm({
  onSave,
  onCancel,
}: {
  onSave: (fields: SectionFields) => Promise<void>;
  onCancel: () => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [fields, setFields] = useState<SectionFields>({
    title: "",
    overview: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const validation = validateSectionTitle(fields.title);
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
          t("customs.form.sectionAddFailed", "Failed to add section"),
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-white/10 bg-[#1E1E1E] p-4 flex flex-col gap-4">
      <h3 className="font-medium">
        {t("customs.form.addSectionTitle", "Add a section")}
      </h3>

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
            : t("customs.form.createSection", "Create section")}
        </button>
      </div>
    </div>
  );
}

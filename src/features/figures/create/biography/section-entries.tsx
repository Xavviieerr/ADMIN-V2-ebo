"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import RepeatSection from "../repeat-section";
import EntryForm from "./entry-form";
import { useBiographyEntries } from "./useBiographyEntries";
import type { BiographyEntry, BiographySection } from "../../model/types";

/**
 * Entry workspace for ONE chapter. Split into its own component so every
 * chapter owns its composer state — sharing one form across chapters made
 * typing in one card mirror into the others.
 */
const SectionEntries = ({
  section,
  onChange,
}: {
  section: BiographySection;
  onChange: (next: BiographyEntry[]) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const entries = section.entries ?? [];
  const form = useBiographyEntries(entries, onChange);
  const sectionKey = section.id ?? section.title;

  return (
    <RepeatSection<BiographyEntry>
      title={t("figures.form.entriesTitle", "Entries")}
      listTitle={t("figures.form.entriesAdded", "Entries added")}
      items={entries}
      onChange={onChange}
      onEdit={form.edit}
      addLabel={form.editingIndex !== null ? t("common.update", "Update") : t("common.add", "Add")}
      emptyLabel={t("figures.form.entriesEmpty", "No entries in this chapter yet")}
      onAdd={form.commit}
      validate={form.validate}
      renderForm={() => (
        <EntryForm
          sectionKey={sectionKey}
          title={form.title}
          onTitleChange={form.setTitle}
          content={form.content}
          onContentChange={form.setContent}
          photo={form.photo}
          onPhotoChange={form.setPhoto}
          showCancel={form.editingIndex !== null}
          onCancel={form.reset}
        />
      )}
      renderSummary={(entry) => (
        <div className="flex flex-col gap-1">
          <p className="font-medium">{entry.title}</p>
          <p className="text-xs text-gray-400 line-clamp-2">{entry.content}</p>
        </div>
      )}
    />
  );
};

export default SectionEntries;

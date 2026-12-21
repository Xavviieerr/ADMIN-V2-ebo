"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { BaseInput, BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type {
  CustomEntryDraft,
  CustomSectionDraft,
} from "../model/payload";
import type { CustomSectionErrors } from "../hooks/useCustomForm";
import { CustomsGalleryField } from "./CustomsMedia";
import FormFieldError from "./FormFieldError";

/**
 * Draft sections/entries for the create screen. Entries are optional; a blank
 * row is simply ignored by the payload builder.
 */
const SectionsEditor = ({
  sections,
  errors,
  onAddSection,
  onRemoveSection,
  onPatchSection,
  onAddEntry,
  onPatchEntry,
  onRemoveEntry,
  hideHeader = false,
}: {
  sections: CustomSectionDraft[];
  errors: Record<string, CustomSectionErrors>;
  onAddSection: () => void;
  onRemoveSection: (key: string) => void;
  onPatchSection: (key: string, patch: Partial<CustomSectionDraft>) => void;
  onAddEntry: (sectionKey: string) => void;
  onPatchEntry: (
    sectionKey: string,
    entryKey: string,
    patch: Partial<CustomEntryDraft>,
  ) => void;
  onRemoveEntry: (sectionKey: string, entryKey: string) => void;
  hideHeader?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <section className="bg-secondary-bg rounded-lg p-4 sm:p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        {!hideHeader && (
          <div>
            <h3 className="font-medium text-lg">
              {t("customs.form.sections", "Sections")}
            </h3>
            <p className="text-sm text-gray-400">
              {t(
                "customs.form.sectionsHint",
                "Break this custom into clear sections. Each section needs a title and overview; entries are optional and can include photos.",
              )}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onAddSection}
          className="secondary-btn ml-auto flex items-center gap-2 shrink-0"
        >
          <Plus size={16} /> {t("customs.form.addSection", "Add section")}
        </button>
      </div>

      {sections.length === 0 && (
        <p className="text-sm text-red-400" role="alert">
          {t(
            "customs.validation.sectionRequired",
            "Add at least one section",
          )}
        </p>
      )}

      {sections.map((section, sectionIndex) => {
        const sectionError = errors[section.key];
        return (
          <div
            key={section.key}
            className="rounded-lg border border-white/10 bg-[#1E1E1E] p-4 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h4 className="font-medium">
                {t("customs.form.section", "Section")} {sectionIndex + 1}
              </h4>
              <button
                type="button"
                onClick={() => onRemoveSection(section.key)}
                className="text-red-300 hover:text-red-200 flex items-center gap-1 text-sm"
              >
                <Trash2 size={15} />
                {t("customs.form.removeSection", "Remove section")}
              </button>
            </div>

            <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
              <div className="flex flex-col gap-2">
                <BaseInput
                  label={`${t("customs.form.sectionTitle", "Section title")} ${
                    sectionIndex + 1
                  }`}
                  value={section.title}
                  setValue={(value) =>
                    onPatchSection(section.key, { title: String(value) })
                  }
                  placeholder={t(
                    "customs.form.sectionTitlePlaceholder",
                    "How It Is Performed",
                  )}
                />
                <FormFieldError message={sectionError?.title} />
              </div>

              <div className="flex flex-col gap-2 md:col-span-2">
                <BaseTextArea
                  label={`${t("customs.form.sectionOverview", "Section overview")} ${
                    sectionIndex + 1
                  }`}
                  value={section.overview}
                  setValue={(value) =>
                    onPatchSection(section.key, { overview: value })
                  }
                  placeholder={t(
                    "customs.form.sectionOverviewPlaceholder",
                    "Elders gather at the village square to offer prayers of thanks before the feast begins.",
                  )}
                  rows={4}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {section.entries.map((entry, entryIndex) => (
                <div
                  key={entry.key}
                  className="rounded-md border border-white/10 p-3 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-gray-300">
                      {t("customs.form.entry", "Entry")} {entryIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveEntry(section.key, entry.key)}
                      className="text-red-300 hover:text-red-200 flex items-center gap-1 text-sm"
                    >
                      <Trash2 size={14} />
                      {t("customs.form.removeEntry", "Remove entry")}
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
                    <div className="flex flex-col gap-2">
                      <BaseInput
                        label={`${t("customs.form.entryTitle", "Entry title")} ${
                          entryIndex + 1
                        }`}
                        value={entry.title}
                        setValue={(value) =>
                          onPatchEntry(section.key, entry.key, {
                            title: String(value),
                          })
                        }
                        placeholder={t(
                          "customs.form.entryTitlePlaceholder",
                          "The Opening Ceremony",
                        )}
                      />
                    </div>

                    <div className="flex flex-col gap-2 md:col-span-2">
                      <BaseTextArea
                        label={`${t(
                          "customs.form.entryContent",
                          "Entry content",
                        )} ${entryIndex + 1}`}
                        value={entry.content}
                        setValue={(value) =>
                          onPatchEntry(section.key, entry.key, { content: value })
                        }
                        placeholder={t(
                          "customs.form.entryContentPlaceholder",
                          "The festival begins with the eldest man offering prayers and pouring libation to the ancestors...",
                        )}
                        rows={8}
                      />
                    </div>
                  </div>

                  <CustomsGalleryField
                    label={`${t("customs.form.entryPhotos", "Entry photos")} ${
                      entryIndex + 1
                    }`}
                    values={entry.photos}
                    onChange={(photos) =>
                      onPatchEntry(section.key, entry.key, { photos })
                    }
                  />
                  <p className="text-xs text-gray-500">
                    {t(
                      "customs.form.entryPhotosHint",
                      "Add clear images that show this entry.",
                    )}
                  </p>

                  <FormFieldError message={sectionError?.entries[entry.key]} />
                </div>
              ))}

              <button
                type="button"
                onClick={() => onAddEntry(section.key)}
                className="secondary-btn flex items-center gap-2 w-fit"
              >
                <Plus size={16} />
                {t("customs.form.addEntry", "Add entry")}
              </button>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default SectionsEditor;

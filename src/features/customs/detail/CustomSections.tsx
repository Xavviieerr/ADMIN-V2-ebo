"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { buildSectionCreatePayload } from "../model/payload";
import type { SectionEditorController } from "../hooks/useSectionEditor";
import AddSectionForm from "./sections/AddSectionForm";
import CustomSectionCard from "./sections/CustomSectionCard";

/**
 * Inline section/entry management for the detail page.
 *
 * Reordering controls are intentionally omitted until PATCH /sections
 * `order` persistence has been verified against an authorised admin account.
 */
const CustomSections = ({
  editor,
  canEdit,
}: {
  editor: SectionEditorController;
  canEdit: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [addingSection, setAddingSection] = useState(false);

  const ordered = [...editor.sections].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );

  const addSection = async (fields: {
    title: string;
    overview: string;
  }) => {
    await editor.addSection(buildSectionCreatePayload(fields));
    setAddingSection(false);
    toast.success(t("customs.form.sectionAdded", "Section added"));
  };

  if (ordered.length === 0 && !addingSection) {
    return (
      <div className="bg-gray-txt-100 rounded-md px-4 py-10 flex flex-col items-center gap-4 text-center">
        <p className="text-sm text-gray-300">
          {t("customs.detail.noSections", "No sections have been added yet.")}
        </p>
        {canEdit && (
          <button
            type="button"
            onClick={() => setAddingSection(true)}
            className="secondary-btn flex items-center gap-2"
          >
            <Plus size={16} />
            {t("customs.form.addSection", "Add section")}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {canEdit && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-gray-400">
            {t(
              "customs.detail.inlineEditHint",
              "Sections and entries save independently. Successful changes are kept if a later request fails.",
            )}
          </p>
          {!addingSection && (
            <button
              type="button"
              onClick={() => setAddingSection(true)}
              className="secondary-btn flex items-center gap-2 shrink-0"
            >
              <Plus size={16} />
              {t("customs.form.addSection", "Add section")}
            </button>
          )}
        </div>
      )}

      {addingSection && (
        <AddSectionForm
          onCancel={() => setAddingSection(false)}
          onSave={addSection}
        />
      )}

      {ordered.map((section, sectionIndex) => (
        <CustomSectionCard
          key={section.id}
          section={section}
          sectionIndex={sectionIndex}
          editor={editor}
          canEdit={canEdit}
        />
      ))}
    </div>
  );
};

export default CustomSections;

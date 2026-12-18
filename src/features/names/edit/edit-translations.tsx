"use client";

import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import type { NameFormDataType } from "../model/types";
import { validateTranslationDraft, VALIDATION_EN } from "../model/validation";
import {
  createLocalTranslationId,
  isLocalTranslationId,
} from "./translation-plan";
import TranslationList, { type TranslationDraft } from "./TranslationList";
import TranslationDraftForm from "./TranslationDraftForm";

// Local-only translation editor. Nothing is sent until the form's single
// "Save Changes" action runs the diff against the server snapshot.
const EditTranslations = ({
  formData,
  setFormData,
  saving = false,
}: {
  formData: NameFormDataType;
  setFormData: React.Dispatch<React.SetStateAction<NameFormDataType>>;
  saving?: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [translationForm, setTranslationForm] = useState<TranslationDraft>({
    id: "",
    translation: "",
    notes: "",
  });

  const resetTranslationForm = () =>
    setTranslationForm({ id: "", translation: "", notes: "" });

  const handleAddOrUpdateTranslation = () => {
    const error = validateTranslationDraft(translationForm.translation);
    if (error) return toast.error(t(error, VALIDATION_EN[error] ?? error));

    if (translationForm.id) {
      setFormData((prev) => ({
        ...prev,
        translations: prev.translations.map((item) =>
          item.id === translationForm.id
            ? {
                ...item,
                translation: translationForm.translation,
                notes: translationForm.notes,
              }
            : item,
        ),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        translations: [
          ...prev.translations,
          {
            id: createLocalTranslationId(),
            translation: translationForm.translation,
            notes: translationForm.notes,
          },
        ],
      }));
    }

    resetTranslationForm();
  };

  const handleEditTranslation = (id: string) => {
    const match = formData.translations.find((item) => item.id === id);
    if (!match) return;
    setTranslationForm(match);
  };

  const handleRemoveLocalTranslation = (id: string) => {
    if (!isLocalTranslationId(id)) return;
    setFormData((prev) => ({
      ...prev,
      translations: prev.translations.filter((item) => item.id !== id),
    }));
    if (translationForm.id === id) resetTranslationForm();
  };

  return (
    <div className=" flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full h-fit">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>
          {translationForm.id
            ? t("common.dictionary.editTranslation", "Edit Translation")
            : t("names.carousel.title", "Translations")}
        </h2>
      </div>

      <div className="flex flex-col my-6 gap-4">
        {!translationForm.id && (
          <TranslationList
            translations={formData.translations}
            onEdit={handleEditTranslation}
            onRemoveLocal={handleRemoveLocalTranslation}
          />
        )}

        <TranslationDraftForm
          draft={translationForm}
          onDraftChange={setTranslationForm}
          busy={saving}
          onAdd={handleAddOrUpdateTranslation}
          onUpdate={handleAddOrUpdateTranslation}
          onCancel={resetTranslationForm}
        />
      </div>
    </div>
  );
};

export default EditTranslations;

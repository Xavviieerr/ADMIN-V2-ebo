"use client";

import React, { useEffect, useState } from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { Loader, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  addThemeTranslation,
  deleteThemeTranslation,
  updateThemeTranslation,
} from "../api/themes";
import { getExpressionThemesErrorMessage } from "../api/errors";
import {
  THEME_LANGUAGES,
  THEME_LANGUAGE_LABEL_KEYS,
} from "../model/constants";
import type {
  ExpressionTheme,
  ThemeTranslation,
  ThemeTranslationFormValues,
  TranslationFormFieldErrors,
} from "../model/types";
import {
  themeDisplayName,
  validateTranslationForm,
} from "../model/validation";

const emptyForm: ThemeTranslationFormValues = {
  language: "",
  name: "",
  description: "",
};

const ThemeTranslationsDialog = ({
  show,
  theme,
  canEdit = true,
  onClose,
  onThemeChange,
}: {
  show: boolean;
  theme: ExpressionTheme | null;
  canEdit?: boolean;
  onClose: () => void;
  onThemeChange: (theme: ExpressionTheme) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [translations, setTranslations] = useState<ThemeTranslation[]>([]);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editingLanguage, setEditingLanguage] = useState<string | null>(null);
  const [form, setForm] = useState<ThemeTranslationFormValues>(emptyForm);
  const [errors, setErrors] = useState<TranslationFormFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [deletingLanguage, setDeletingLanguage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!show || !theme) return;
    setTranslations(theme.translations ?? []);
    setFormMode(null);
    setEditingLanguage(null);
    setForm(emptyForm);
    setErrors({});
    setDeletingLanguage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, theme?.id]);

  const existingLanguages = new Set(translations.map((item) => item.language));
  const availableLanguages = THEME_LANGUAGES.filter(
    (language) => !existingLanguages.has(language),
  );

  const languageLabel = (language: string) =>
    t(
      THEME_LANGUAGE_LABEL_KEYS[language] ?? "",
      language.replace(/_/g, " "),
    );

  const startAdd = () => {
    setFormMode("add");
    setEditingLanguage(null);
    setErrors({});
    setForm({
      language: availableLanguages[0] ?? "",
      name: "",
      description: "",
    });
  };

  const startEdit = (translation: ThemeTranslation) => {
    setFormMode("edit");
    setEditingLanguage(translation.language);
    setErrors({});
    setForm({
      language: translation.language,
      name: translation.name ?? "",
      description: translation.description ?? "",
    });
  };

  const resetForm = () => {
    setFormMode(null);
    setEditingLanguage(null);
    setForm(emptyForm);
    setErrors({});
  };

  const updateForm = <K extends keyof ThemeTranslationFormValues>(
    key: K,
    value: ThemeTranslationFormValues[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    if (key === "language" && errors.language) {
      setErrors((previous) => ({ ...previous, language: undefined }));
    }
    if (key === "name" && errors.name) {
      setErrors((previous) => ({ ...previous, name: undefined }));
    }
  };

  const applyTranslations = (next: ThemeTranslation[]) => {
    if (!theme) return;
    setTranslations(next);
    onThemeChange({ ...theme, translations: next });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!theme) return;
    const nextErrors = validateTranslationForm(form);
    setErrors(nextErrors);
    if (nextErrors.language || nextErrors.name) return;

    const name = form.name.trim();
    const description = form.description.trim();
    const token = tokenStorage.getAccessToken();
    setSaving(true);

    try {
      if (formMode === "edit" && editingLanguage) {
        const result = await updateThemeTranslation(
          theme.id,
          editingLanguage,
          { name, description },
          token,
        );
        const updated: ThemeTranslation = {
          ...result,
          language: editingLanguage,
          name,
          description,
        };
        const next = translations.map((item) =>
          item.language === editingLanguage ? { ...item, ...updated } : item,
        );
        applyTranslations(next);
        toast.success(
          t("expressionThemes.translations.updateSuccess", "Translation updated."),
        );
      } else {
        const result = await addThemeTranslation(
          theme.id,
          { language: form.language, name, description },
          token,
        );
        const added: ThemeTranslation = {
          ...result,
          language: form.language,
          name,
          description,
        };
        const next = [
          ...translations.filter((item) => item.language !== form.language),
          added,
        ];
        applyTranslations(next);
        toast.success(
          t("expressionThemes.translations.addSuccess", "Translation added."),
        );
      }
      resetForm();
    } catch (error) {
      const fallback =
        formMode === "edit"
          ? t(
              "expressionThemes.translations.updateFailed",
              "Couldn't update translation. Please try again.",
            )
          : t(
              "expressionThemes.translations.addFailed",
              "Couldn't add translation. Please try again.",
            );
      toast.error(getExpressionThemesErrorMessage(error, fallback));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (language: string) => {
    if (!theme) return;
    setDeleting(true);
    try {
      await deleteThemeTranslation(
        theme.id,
        language,
        tokenStorage.getAccessToken(),
      );
      applyTranslations(
        translations.filter((item) => item.language !== language),
      );
      setDeletingLanguage(null);
      if (editingLanguage === language) resetForm();
      toast.success(
        t(
          "expressionThemes.translations.deleteSuccess",
          "Translation deleted.",
        ),
      );
    } catch (error) {
      toast.error(
        getExpressionThemesErrorMessage(
          error,
          t(
            "expressionThemes.translations.deleteFailed",
            "Couldn't delete translation. Please try again.",
          ),
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!show || !theme) return null;

  return (
    <ModalLayout size="3xl" onClose={saving || deleting ? undefined : onClose}>
      <div className="flex w-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold md:text-2xl">
              {t("expressionThemes.translations.title", "Theme translations")}
            </h2>
            <p className="mt-1 break-words text-sm text-gray-400">
              {themeDisplayName(theme)} —{" "}
              {t(
                "expressionThemes.translations.subtitle",
                "Add translated names and descriptions for this theme.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving || deleting}
            className="shrink-0 text-gray-400 hover:text-white disabled:opacity-50"
            aria-label={t("common.close", "Close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {translations.length === 0 ? (
          <p className="text-sm text-gray-400">
            {t("expressionThemes.translations.empty", "No translations yet.")}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {translations.map((translation) => (
              <div
                key={translation.language}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
              >
                {deletingLanguage === translation.language ? (
                  <div className="flex flex-col gap-3">
                    <div>
                      <p className="font-medium">
                        {t(
                          "expressionThemes.translations.deleteTitle",
                          "Delete translation?",
                        )}
                      </p>
                      <p className="text-sm text-gray-400">
                        {t(
                          "expressionThemes.translations.deleteBody",
                          "This translation will be removed from the theme.",
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setDeletingLanguage(null)}
                        disabled={deleting}
                        className="secondary-btn disabled:opacity-50"
                      >
                        {t("common.cancel", "Cancel")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(translation.language)}
                        disabled={deleting}
                        className="primary-btn bg-base-red text-white disabled:opacity-60"
                      >
                        {deleting ? (
                          <Loader className="h-4 w-4 animate-spin" />
                        ) : (
                          t("common.delete", "Delete")
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-medium text-foreground-50">
                        {languageLabel(translation.language)}
                      </p>
                      <p className="break-words text-sm text-white">
                        {translation.name}
                      </p>
                      {translation.description && (
                        <p className="break-words text-xs text-gray-400">
                          {translation.description}
                        </p>
                      )}
                    </div>
                    {canEdit && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(translation)}
                          className="secondary-btn flex items-center gap-2"
                        >
                          <Pencil className="h-4 w-4" />
                          {t("common.edit", "Edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingLanguage(translation.language)}
                          className="secondary-btn flex items-center gap-2 text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                          {t("common.delete", "Delete")}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {formMode ? (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-4"
          >
            <h3 className="font-medium">
              {formMode === "edit"
                ? t("expressionThemes.translations.edit", "Edit translation")
                : t("expressionThemes.translations.add", "Add translation")}
            </h3>

            <label className="flex flex-col gap-2 text-sm">
              <span>{t("expressionThemes.translations.language", "Language")}</span>
              <select
                className="input"
                value={form.language}
                disabled={formMode === "edit"}
                onChange={(event) => updateForm("language", event.target.value)}
                aria-invalid={Boolean(errors.language)}
              >
                <option value="" disabled>
                  {t("expressionThemes.translations.language", "Language")}
                </option>
                {(formMode === "edit"
                  ? THEME_LANGUAGES.filter(
                      (language) => language === form.language,
                    )
                  : availableLanguages
                ).map((language) => (
                  <option key={language} value={language}>
                    {languageLabel(language)}
                  </option>
                ))}
              </select>
              {errors.language && (
                <span role="alert" className="text-xs text-red-400">
                  {t(
                    "expressionThemes.translations.languageRequired",
                    "Select a language.",
                  )}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-2 text-sm">
              <span>
                {t("expressionThemes.translations.name", "Translated name")}
              </span>
              <input
                type="text"
                className="input"
                value={form.name}
                onChange={(event) => updateForm("name", event.target.value)}
                placeholder={t(
                  "expressionThemes.translations.namePlaceholder",
                  "Theme name in this language",
                )}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && (
                <span role="alert" className="text-xs text-red-400">
                  {t(
                    "expressionThemes.translations.nameRequired",
                    "A translated name is required.",
                  )}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-2 text-sm">
              <span>
                {t(
                  "expressionThemes.translations.description",
                  "Translated description",
                )}
              </span>
              <textarea
                rows={3}
                className="input resize-y"
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                placeholder={t(
                  "expressionThemes.translations.descriptionPlaceholder",
                  "Theme description in this language",
                )}
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="secondary-btn disabled:opacity-50"
              >
                {t("common.cancel", "Cancel")}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="primary-btn flex items-center gap-2 disabled:opacity-60"
              >
                {saving ? <Loader className="h-4 w-4 animate-spin" /> : null}
                {t("common.save", "Save")}
              </button>
            </div>
          </form>
        ) : canEdit ? (
          <button
            type="button"
            onClick={startAdd}
            disabled={availableLanguages.length === 0 || deleting}
            className="secondary-btn flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
          >
            <Plus className="h-4 w-4" />
            {t("expressionThemes.translations.add", "Add translation")}
          </button>
        ) : null}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving || deleting}
            className="secondary-btn disabled:opacity-50"
          >
            {t("common.close", "Close")}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ThemeTranslationsDialog;

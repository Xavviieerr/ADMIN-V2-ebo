"use client";

import React, { useEffect, useRef, useState } from "react";
import ModalLayout from "@/features/shared/modal-layout";
import MediaPreviewModal from "@/features/shared/components/media-preview-modal";
import { useStagedMediaFile } from "@/features/shared/hooks/useStagedMediaFile";
import { ImagePlus, Loader, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  createExpressionTheme,
  updateExpressionTheme,
  uploadThemeIcon,
} from "../api/themes";
import { getExpressionThemesErrorMessage } from "../api/errors";
import type {
  ExpressionTheme,
  ThemeFormFieldErrors,
  ThemeFormValues,
} from "../model/types";
import {
  nextThemeOrder,
  slugifyThemeName,
  validateThemeForm,
  validateThemeIconFile,
} from "../model/validation";

const emptyValues: ThemeFormValues = {
  name: "",
  description: "",
  icon: "",
  isActive: true,
};

const ThemeFormDialog = ({
  show,
  mode,
  theme,
  existingThemes = [],
  onClose,
  onSaved,
}: {
  show: boolean;
  mode: "create" | "edit";
  theme?: ExpressionTheme | null;
  existingThemes?: ExpressionTheme[];
  onClose: () => void;
  onSaved: (theme: ExpressionTheme | null, mode: "create" | "edit") => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<ThemeFormValues>(emptyValues);
  const [errors, setErrors] = useState<ThemeFormFieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [iconError, setIconError] = useState<string | null>(null);
  const { staged, stage, clear } = useStagedMediaFile();

  useEffect(() => {
    if (!show) {
      clear();
      return;
    }
    if (mode === "edit" && theme) {
      setValues({
        name: theme.name ?? "",
        description: theme.description ?? "",
        icon: theme.icon ?? "",
        isActive: theme.isActive !== false,
      });
    } else {
      setValues(emptyValues);
    }
    clear();
    setErrors({});
    setIconError(null);
    setUploadingIcon(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, mode, theme]);

  const update = <K extends keyof ThemeFormValues>(
    key: K,
    value: ThemeFormValues[K],
  ) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    if (key === "name" && errors.name) {
      setErrors((previous) => ({ ...previous, name: undefined }));
    }
  };

  const handleIconPicked = (file: File | undefined) => {
    if (!file) return;
    const validationError = validateThemeIconFile(file);
    if (validationError === "iconType") {
      const message = t(
        "expressionThemes.form.iconTypeError",
        "Please select an image file.",
      );
      setIconError(message);
      toast.error(message);
      return;
    }
    if (validationError === "iconSize") {
      const message = t(
        "expressionThemes.form.iconSizeError500Kb",
        "Image must be 500KB or smaller.",
      );
      setIconError(message);
      toast.error(message);
      return;
    }

    setIconError(null);
    stage(file);
  };

  const handleApproveIconUpload = async () => {
    if (!staged) return;
    setUploadingIcon(true);
    setIconError(null);
    try {
      const url = await uploadThemeIcon(
        staged.file,
        tokenStorage.getAccessToken(),
      );
      update("icon", url);
      clear();
    } catch (error) {
      const message = getExpressionThemesErrorMessage(
        error,
        t(
          "expressionThemes.form.iconUploadFailed",
          "Couldn't upload icon. Please try again.",
        ),
      );
      setIconError(message);
      toast.error(message);
    } finally {
      setUploadingIcon(false);
    }
  };

  const previewIcon = staged?.url ?? values.icon;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (uploadingIcon) return;
    const nextErrors = validateThemeForm(values);
    setErrors(nextErrors);
    if (nextErrors.name) return;

    const name = values.name.trim();
    const description = values.description.trim();
    const icon = values.icon.trim();
    const order =
      mode === "edit" && theme
        ? (theme.order ?? 0)
        : nextThemeOrder(existingThemes);
    const token = tokenStorage.getAccessToken();
    setSaving(true);

    try {
      if (mode === "edit" && theme) {
        const input = { name, description, icon, order, isActive: values.isActive };
        const result = await updateExpressionTheme(theme.id, input, token);
        const fallback: ExpressionTheme = { ...theme, ...input };
        const saved = result?.id ? result : fallback;
        onSaved(
          {
            ...fallback,
            ...saved,
            translations:
              result?.translations && result.translations.length > 0
                ? result.translations
                : theme.translations ?? [],
          },
          "edit",
        );
        toast.success(t("expressionThemes.form.updateSuccess", "Theme updated."));
      } else {
        // Slug is an internal identifier generated from the user-facing name.
        const slug = slugifyThemeName(name) || "theme";
        const input = { name, slug, description, icon, order, translations: [] as [] };
        const result = await createExpressionTheme(input, token);
        if (result?.id) {
          onSaved(result, "create");
        } else {
          onSaved(null, "create");
        }
        toast.success(t("expressionThemes.form.createSuccess", "Theme created."));
      }
      onClose();
    } catch (error) {
      const fallback =
        mode === "edit"
          ? t("expressionThemes.form.updateFailed", "Couldn't update theme. Please try again.")
          : t("expressionThemes.form.createFailed", "Couldn't create theme. Please try again.");
      toast.error(getExpressionThemesErrorMessage(error, fallback));
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  const busy = saving || uploadingIcon;

  return (
    <>
      <ModalLayout
        size="2xl"
        onClose={busy || staged ? undefined : onClose}
      >
        <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="shrink-0 text-left text-xl font-semibold md:text-2xl">
            {mode === "edit"
              ? t("expressionThemes.form.editTitle", "Edit theme")
              : t("expressionThemes.form.createTitle", "Create theme")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="shrink-0 text-gray-400 hover:text-white disabled:opacity-50"
            aria-label={t("common.close", "Close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="theme-name" className="text-sm font-medium">
            {t("expressionThemes.form.name", "Theme name (shown to users) *")}
          </label>
          <input
            id="theme-name"
            type="text"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder={t("expressionThemes.form.namePlaceholder", "e.g. Proverbs")}
            className="input"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && (
            <p role="alert" className="text-xs text-red-400">
              {t("expressionThemes.form.nameRequired", "A theme name is required.")}
            </p>
          )}
          {mode === "create" && (
            <p className="text-xs text-gray-400">
              {t(
                "expressionThemes.form.slugAutoHint",
                "A URL-safe slug is generated automatically from this name.",
              )}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="theme-description" className="text-sm font-medium">
            {t("expressionThemes.form.description", "Description")}
          </label>
          <textarea
            id="theme-description"
            rows={3}
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder={t(
              "expressionThemes.form.descriptionPlaceholder",
              "Describe what this theme covers",
            )}
            className="input resize-y"
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            {t("expressionThemes.form.icon", "Icon image")}
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <div className="relative shrink-0">
              {previewIcon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewIcon}
                  alt={t("expressionThemes.form.iconPreview", "Theme icon preview")}
                  className="h-20 w-20 rounded-md border border-white/10 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-white/20 text-gray-500">
                  <ImagePlus className="h-5 w-5" />
                </div>
              )}
              {uploadingIcon && previewIcon && (
                <span className="absolute inset-0 flex items-center justify-center rounded-md bg-black/50 text-white">
                  <Loader className="h-5 w-5 animate-spin" />
                </span>
              )}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                id="theme-icon-file"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
                className="hidden"
                disabled={busy}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  handleIconPicked(file);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="secondary-btn flex items-center gap-2 disabled:opacity-50"
              >
                {uploadingIcon ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                {uploadingIcon
                  ? t("expressionThemes.form.iconUploading", "Uploading...")
                  : previewIcon
                    ? t("expressionThemes.form.iconReplace", "Replace image")
                    : t("expressionThemes.form.iconUpload", "Upload image")}
              </button>
              {previewIcon && (
                <button
                  type="button"
                  onClick={() => {
                    update("icon", "");
                    setIconError(null);
                  }}
                  disabled={busy}
                  className="secondary-btn flex items-center gap-2 text-red-300 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("expressionThemes.form.iconRemove", "Remove")}
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-gray-400">
            {t(
              "expressionThemes.form.iconHint500Kb",
              "PNG, JPG, WEBP, HEIC or HEIF up to 500KB.",
            )}
          </p>
          {iconError && (
            <p role="alert" className="text-xs text-red-400">
              {iconError}
            </p>
          )}
        </div>

        {mode === "edit" && (
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) => update("isActive", event.target.checked)}
              className="h-4 w-4 accent-[#ffe6b0]"
            />
            {values.isActive
              ? t("common.active", "Active")
              : t("common.inactive", "Inactive")}
          </label>
        )}

        <div className="flex items-center gap-3 max-sm:flex-col">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="primary-btn w-full flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : mode === "edit" ? (
              t("common.save", "Save")
            ) : (
              t("expressionThemes.addTheme", "Add theme")
            )}
          </button>
        </div>
        </form>
      </ModalLayout>

      <MediaPreviewModal
        open={Boolean(staged)}
        kind="image"
        previewUrl={staged?.url ?? ""}
        fileName={staged?.file.name}
        approving={uploadingIcon}
        onApprove={handleApproveIconUpload}
        onClear={() => {
          clear();
          setIconError(null);
        }}
      />
    </>
  );
};

export default ThemeFormDialog;

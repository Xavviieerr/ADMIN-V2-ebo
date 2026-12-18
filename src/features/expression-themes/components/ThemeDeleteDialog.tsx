"use client";

import React, { useState } from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { Loader, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { deleteExpressionTheme } from "../api/themes";
import { getExpressionThemesErrorMessage } from "../api/errors";
import type { ExpressionTheme } from "../model/types";
import { themeDisplayName } from "../model/validation";

const ThemeDeleteDialog = ({
  show,
  theme,
  onClose,
  onDeleted,
}: {
  show: boolean;
  theme: ExpressionTheme | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!theme) return;
    setLoading(true);
    try {
      await deleteExpressionTheme(theme.id, tokenStorage.getAccessToken());
      toast.success(t("expressionThemes.delete.success", "Theme deleted."));
      onDeleted(theme.id);
      onClose();
    } catch (error) {
      toast.error(
        getExpressionThemesErrorMessage(
          error,
          t(
            "expressionThemes.delete.failed",
            "Couldn't delete theme. Please try again.",
          ),
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  if (!show || !theme) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex w-full flex-col items-center gap-6">
        <h2 className="text-center text-xl font-medium md:text-2xl">
          {t("expressionThemes.delete.title", "Delete theme?")}
        </h2>
        <Trash2 size={52} className="text-gray-txt-50" />
        <p className="break-words text-center font-medium max-md:text-sm">
          <span className="block font-semibold">{themeDisplayName(theme)}</span>
          {t(
            "expressionThemes.delete.body",
            "This permanently removes the theme. This action cannot be undone.",
          )}
        </p>
        <div className="flex w-full items-center gap-4 font-medium max-sm:flex-col">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="primary-btn bg-base-red text-white w-full flex justify-center disabled:opacity-60"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t("common.delete", "Delete")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ThemeDeleteDialog;

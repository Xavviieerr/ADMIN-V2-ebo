"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { useCreateExpressionDraft } from "../context";
import { ThemesFields } from "../../components/fields/themes-fields";
import type { ExpressionStage } from "../stage-nav";

export default function ThemesStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const { values, handlers, themes, themesLoadError } =
    useCreateExpressionDraft();

  if (stage !== "themes") return null;

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      {themesLoadError && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
        >
          {t(
            "expressions.form.themesLoadError",
            "Couldn't load expression themes. Reload the page to try again.",
          )}{" "}
          <span className="text-gray-300">({themesLoadError})</span>
        </p>
      )}
      {!canEditThemes && (
        <p className="text-sm text-gray-400">
          {t(
            "expressions.form.themesNoPermission",
            "You don't have permission to change themes.",
          )}
        </p>
      )}
      <ThemesFields
        values={values}
        themes={themes}
        canEditThemes={canEditThemes}
        toggleTheme={handlers.toggleTheme}
      />
    </div>
  );
}

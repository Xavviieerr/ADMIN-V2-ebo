"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { useCreateExpressionDraft } from "../context";
import { useStageNavigation } from "../useStageNavigation";
import StageLayout from "../StageLayout";
import { ThemesFields } from "../../components/fields/themes-fields";
import type { ExpressionStage } from "../stage-nav";

export default function ThemesStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const { values, handlers, themes, themesLoadError } =
    useCreateExpressionDraft();
  const onPrimary = useStageNavigation("themes");

  if (stage !== "themes") return null;

  return (
    <StageLayout
      stage="themes"
      title={t("expressions.stages.themes", "Themes")}
      hint={
        canEditThemes
          ? t(
              "expressions.stages.themesHint",
              "Select the themes this expression belongs to.",
            )
          : t(
              "expressions.form.themesNoPermission",
              "You don't have permission to change themes.",
            )
      }
      onPrimary={onPrimary}
    >
      <div className="flex flex-col gap-4 rounded-md bg-gray-txt-100 p-4 md:p-8">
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
        <ThemesFields
          values={values}
          themes={themes}
          canEditThemes={canEditThemes}
          toggleTheme={handlers.toggleTheme}
        />
      </div>
    </StageLayout>
  );
}

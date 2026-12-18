"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader, Save } from "lucide-react";
import { toast } from "sonner";
import { GoBackButton, NoAccessState } from "@/features/shared";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import {
  EXPRESSION_PERMISSIONS,
  EXPRESSION_THEME_PERMISSIONS,
} from "@/types/permissions";
import {
  fetchExpressionDetail,
  setExpressionThemes,
  updateExpression,
} from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import { EXPRESSIONS_LIST_PATH, expressionDetailHref } from "../model/constants";
import {
  buildUpdateExpressionPayload,
  expressionFormValuesFromDetail,
  haveSameThemeIds,
  validateExpressionForm,
} from "../model/form";
import { scrollToExpressionError } from "../model/scroll-to-error";
import type { ExpressionDetail, ExpressionRegionOption } from "../model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import { useExpressionFormState } from "../hooks/useExpressionFormState";
import { FormSection } from "./form-section";
import { DetailsFields } from "./fields/details-fields";
import { OriginFields } from "./fields/origin-fields";
import { ThemesFields } from "./fields/themes-fields";

const ExpressionForm = ({
  expression,
  themes,
  themesLoadError = null,
  regions = [],
  regionsLoadError = null,
}: {
  expression: ExpressionDetail;
  themes: ExpressionTheme[];
  themesLoadError?: string | null;
  regions?: ExpressionRegionOption[];
  regionsLoadError?: string | null;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditExpression = hasPermission(EXPRESSION_PERMISSIONS.edit);
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { values, errors, setErrors, handlers } = useExpressionFormState({
    initialValues: () => expressionFormValuesFromDetail(expression),
    onChange: () => setSubmitError(null),
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canEditExpression) return;
    const nextErrors = validateExpressionForm(values, "edit");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const message = t(
        "expressions.form.fixErrors",
        "Please fix the highlighted fields.",
      );
      setSubmitError(message);
      toast.error(message);
      scrollToExpressionError(nextErrors);
      return;
    }

    const token = tokenStorage.getAccessToken();
    setSaving(true);
    setSubmitError(null);

    try {
      const originalThemeIds = (expression.themes ?? []).map((theme) => theme.id);
      const themesChanged = !haveSameThemeIds(originalThemeIds, values.themeIds);
      await updateExpression(
        expression.id,
        buildUpdateExpressionPayload(values),
        token,
      );
      if (themesChanged && canEditThemes) {
        await setExpressionThemes(expression.id, values.themeIds, token);
      }
      try {
        await fetchExpressionDetail(expression.id, token);
      } catch {
        // Navigation refresh will re-fetch the saved detail.
      }
      toast.success(t("expressions.form.updateSuccess", "Expression updated."));
      router.push(expressionDetailHref(expression.id));
      router.refresh();
    } catch (error) {
      const message = getExpressionsErrorMessage(
        error,
        t(
          "expressions.form.updateFailed",
          "Couldn't update expression. Please try again.",
        ),
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const backHref = expressionDetailHref(expression.id);

  if (!canEditExpression) {
    return (
      <div className="h-full min-h-0 overflow-y-auto p-3 text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
        <GoBackButton link={EXPRESSIONS_LIST_PATH} />
        <div className="dark-box w-full px-4 py-8 md:px-8">
          <NoAccessState />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 overflow-y-auto p-3 text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
      <GoBackButton link={backHref} />

      <div className="dark-box w-full space-y-6 px-4 pb-20">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {t("expressions.form.editTitle", "Edit expression")}
          </h1>
          <p className="text-sm text-gray-400">
            {t(
              "expressions.form.editSubtitle",
              "Update the expression details below.",
            )}
          </p>
          <p className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-300">
            {t(
              "expressions.form.editLimitsNotice",
              "Only the core fields are updated here. Existing translations, words, and examples are preserved.",
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <FormSection
            title={t("expressions.form.basicSection", "Expression details")}
          >
            <DetailsFields
              values={values}
              errors={errors}
              updateField={handlers.updateField}
              updateVariant={handlers.updateVariant}
              regionOptions={regions}
              regionLoadError={regionsLoadError}
            />
          </FormSection>

          <FormSection title={t("expressions.form.originSection", "Origin")}>
            <OriginFields
              values={values}
              errors={errors}
              updateField={handlers.updateField}
            />
          </FormSection>

          <FormSection
            title={t("expressions.fields.themes", "Themes")}
            description={
              !canEditThemes
                ? t(
                    "expressions.form.themesNoPermission",
                    "You don't have permission to change themes.",
                  )
                : t(
                    "expressions.form.themesHint",
                    "Select the themes this expression belongs to.",
                  )
            }
          >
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
          </FormSection>

          {submitError && (
            <p
              id="expression-form-errors"
              role="alert"
              tabIndex={-1}
              className="break-words rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              {submitError}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link href={backHref} className="secondary-btn text-center">
              {t("common.cancel", "Cancel")}
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="primary-btn flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving
                ? t("common.saving", "Saving...")
                : t("common.save", "Save changes")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpressionForm;

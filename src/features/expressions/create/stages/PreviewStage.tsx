"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { createExpression } from "../../api/expressions";
import { getExpressionsErrorMessage } from "../../api/errors";
import { EXPRESSIONS_LIST_PATH, expressionDetailHref } from "../../model/constants";
import { buildCreateExpressionPayload } from "../../model/form";
import { useCreateExpressionDraft } from "../context";
import StageLayout from "../StageLayout";
import PreviewSummary from "../preview-summary";
import {
  expressionStageHref,
  type ExpressionStage,
} from "../stage-nav";
import { stageLabel } from "../stage-meta";

export default function PreviewStage({ stage }: { stage: ExpressionStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canEditThemes = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const { values, issues, validateAll, clearDraft } =
    useCreateExpressionDraft();
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!validateAll()) {
      const message = t(
        "expressions.form.fixErrors",
        "Please fix the highlighted fields.",
      );
      setSubmitError(message);
      toast.error(message);
      return;
    }

    const token = tokenStorage.getAccessToken();
    setSaving(true);
    setSubmitError(null);
    try {
      const payload = buildCreateExpressionPayload(values);
      const created = await createExpression(
        {
          ...payload,
          // Theme assignment is gated by edit_expression_theme.
          themeIds: canEditThemes ? payload.themeIds : [],
        },
        token,
      );
      toast.success(t("expressions.form.createSuccess", "Expression created."));
      clearDraft();
      router.push(
        created?.id ? expressionDetailHref(created.id) : EXPRESSIONS_LIST_PATH,
      );
      router.refresh();
    } catch (error) {
      const message = getExpressionsErrorMessage(
        error,
        t(
          "expressions.form.createFailed",
          "Couldn't create expression. Please try again.",
        ),
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (stage !== "preview") return null;

  return (
    <StageLayout
      stage="preview"
      title={t("expressions.stages.preview", "Preview")}
      hint={t(
        "expressions.stages.previewHint",
        "Check everything below. Creating the expression sends the details and nested content in one request.",
      )}
      onPrimary={handleSubmit}
      saving={saving}
      errorMessage={submitError}
      onDismissError={() => setSubmitError(null)}
    >
      <div className="flex flex-col gap-5">
        {issues.length > 0 ? (
          <div
            id="expression-form-errors"
            tabIndex={-1}
            role="alert"
            className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {t(
                "expressions.stages.issuesTitle",
                "Fix these before you can create the expression",
              )}
            </div>
            <p className="mt-1 text-xs text-red-200/80">
              {t(
                "expressions.stages.issuesHint",
                "Some sections still need attention before you can create this expression.",
              )}
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {issues.map((issue) => (
                <li key={`${issue.stage}-${issue.field}`}>
                  <Link
                    href={expressionStageHref(issue.stage)}
                    scroll={false}
                    className="flex items-start justify-between gap-3 rounded border border-red-500/20 bg-black/10 px-3 py-2 text-xs text-red-100 transition-colors hover:bg-black/20"
                  >
                    <span className="min-w-0 break-words">
                      <span className="font-medium">
                        {stageLabel(t, issue.stage)}:
                      </span>{" "}
                      {issue.message}
                    </span>
                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-300">
            {t("expressions.stages.noIssues", "No issues found.")}
          </p>
        )}

        <PreviewSummary />
      </div>
    </StageLayout>
  );
}

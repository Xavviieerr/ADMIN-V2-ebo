"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, ChevronRight } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import PreviewSummary from "../preview-summary";
import { expressionStageHref, type ExpressionStage } from "../stage-nav";
import { stageLabel } from "../stage-meta";

export default function PreviewStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { issues } = useCreateExpressionDraft();

  if (stage !== "preview") return null;

  return (
    <div className="flex flex-col gap-5 rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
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
  );
}

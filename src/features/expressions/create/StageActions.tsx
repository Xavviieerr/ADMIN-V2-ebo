"use client";

import React from "react";
import Link from "next/link";
import { Loader, Save } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { EXPRESSIONS_LIST_PATH } from "../model/constants";
import { useCreateExpressionDraft } from "./context";
import {
  previousExpressionStageHref,
  type ExpressionStage,
} from "./stage-nav";

export default function StageActions({
  stage,
  onPrimary,
  saving = false,
}: {
  stage: ExpressionStage;
  onPrimary: () => void;
  saving?: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hydrated } = useCreateExpressionDraft();
  const isPreview = stage === "preview";

  return (
    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={previousExpressionStageHref(stage)}
          scroll={false}
          className="secondary-btn text-center"
        >
          {t("common.back", "Back")}
        </Link>
        <Link href={EXPRESSIONS_LIST_PATH} className="text-sm text-gray-400 hover:text-white">
          {t("common.cancel", "Cancel")}
        </Link>
        {hydrated && (
          <span className="text-xs text-gray-500">
            {t("expressions.stages.savedDraft", "Draft saved automatically")}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onPrimary}
        disabled={saving}
        className="primary-btn flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {saving ? (
          <Loader className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {isPreview
          ? saving
            ? t("common.saving", "Saving...")
            : t("expressions.form.createButton", "Create expression")
          : t("expressions.stages.saveContinue", "Save & continue")}
      </button>
    </div>
  );
}

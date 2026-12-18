"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import StageActions from "./StageActions";
import type { ExpressionStage } from "./stage-nav";

export default function StageLayout({
  stage,
  title,
  hint,
  errorMessage,
  onDismissError,
  onPrimary,
  saving = false,
  children,
}: {
  stage: ExpressionStage;
  title: string;
  hint: string;
  errorMessage?: string | null;
  onDismissError?: () => void;
  onPrimary: () => void;
  saving?: boolean;
  children: React.ReactNode;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  return (
    <div className="dark-box w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-medium text-white">{title}</h1>
        <p className="text-sm text-gray-400">{hint}</p>
      </div>

      <div className="mt-8">{children}</div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
        >
          <span className="break-words">{errorMessage}</span>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              className="text-xs underline hover:text-white"
            >
              {t("common.dismiss", "Dismiss")}
            </button>
          )}
        </div>
      )}

      <StageActions stage={stage} onPrimary={onPrimary} saving={saving} />
    </div>
  );
}

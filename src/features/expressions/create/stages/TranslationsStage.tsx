"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import { useStageNavigation } from "../useStageNavigation";
import StageLayout from "../StageLayout";
import { TranslationsFields } from "../../components/fields/translations-fields";
import type { ExpressionStage } from "../stage-nav";

export default function TranslationsStage({
  stage,
}: {
  stage: ExpressionStage;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, errors, handlers } = useCreateExpressionDraft();
  const onPrimary = useStageNavigation("translations");

  if (stage !== "translations") return null;

  return (
    <StageLayout
      stage="translations"
      title={t("expressions.stages.translations", "Translations")}
      hint={t(
        "expressions.stages.translationsHint",
        "Add meanings and literal translations in other languages.",
      )}
      onPrimary={onPrimary}
    >
      <div className="flex flex-col gap-4 rounded-md bg-gray-txt-100 p-4 md:p-8">
        <TranslationsFields
          values={values}
          errors={errors}
          handlers={handlers}
        />
      </div>
    </StageLayout>
  );
}

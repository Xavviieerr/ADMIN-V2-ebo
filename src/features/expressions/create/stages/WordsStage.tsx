"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import { useStageNavigation } from "../useStageNavigation";
import StageLayout from "../StageLayout";
import { WordsFields } from "../../components/fields/words-fields";
import type { ExpressionStage } from "../stage-nav";

export default function WordsStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, errors, handlers } = useCreateExpressionDraft();
  const onPrimary = useStageNavigation("words");

  if (stage !== "words") return null;

  return (
    <StageLayout
      stage="words"
      title={t("expressions.stages.words", "Words")}
      hint={t(
        "expressions.stages.wordsHint",
        "Break the expression down into words.",
      )}
      onPrimary={onPrimary}
    >
      <div className="flex flex-col gap-4 rounded-md bg-gray-txt-100 p-4 md:p-8">
        <WordsFields values={values} errors={errors} handlers={handlers} />
      </div>
    </StageLayout>
  );
}

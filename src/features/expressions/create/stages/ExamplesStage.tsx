"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import { useStageNavigation } from "../useStageNavigation";
import StageLayout from "../StageLayout";
import { ExamplesFields } from "../../components/fields/examples-fields";
import type { ExpressionStage } from "../stage-nav";

export default function ExamplesStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, errors, handlers } = useCreateExpressionDraft();
  const onPrimary = useStageNavigation("examples");

  if (stage !== "examples") return null;

  return (
    <StageLayout
      stage="examples"
      title={t("expressions.stages.examples", "Examples")}
      hint={t(
        "expressions.stages.examplesHint",
        "Add usage examples for this expression.",
      )}
      onPrimary={onPrimary}
    >
      <div className="flex flex-col gap-4 rounded-md bg-gray-txt-100 p-4 md:p-8">
        <ExamplesFields
          values={values}
          errors={errors}
          handlers={handlers}
        />
      </div>
    </StageLayout>
  );
}

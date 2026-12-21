"use client";

import React from "react";
import { useCreateExpressionDraft } from "../context";
import { TranslationsFields } from "../../components/fields/translations-fields";
import type { ExpressionStage } from "../stage-nav";

export default function TranslationsStage({
  stage,
}: {
  stage: ExpressionStage;
}) {
  const { values, errors, handlers } = useCreateExpressionDraft();

  if (stage !== "translations") return null;

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <TranslationsFields
        values={values}
        errors={errors}
        handlers={handlers}
      />
    </div>
  );
}

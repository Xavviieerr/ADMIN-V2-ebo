"use client";

import React from "react";
import { useCreateExpressionDraft } from "../context";
import { ExamplesFields } from "../../components/fields/examples-fields";
import type { ExpressionStage } from "../stage-nav";

export default function ExamplesStage({ stage }: { stage: ExpressionStage }) {
  const { values, errors, handlers } = useCreateExpressionDraft();

  if (stage !== "examples") return null;

  return (
    <div className="flex flex-col gap-4 rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <ExamplesFields
        values={values}
        errors={errors}
        handlers={handlers}
      />
    </div>
  );
}

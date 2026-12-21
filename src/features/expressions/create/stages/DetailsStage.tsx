"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import { DetailsFields } from "../../components/fields/details-fields";
import { OriginFields } from "../../components/fields/origin-fields";
import type { ExpressionStage } from "../stage-nav";

export default function DetailsStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, errors, handlers, regions, regionsLoadError } =
    useCreateExpressionDraft();

  if (stage !== "details") return null;

  return (
    <div className="flex flex-col gap-6 rounded-xl bg-secondary-bg p-4 sm:p-6 md:p-8">
      <DetailsFields
        values={values}
        errors={errors}
        updateField={handlers.updateField}
        updateVariant={handlers.updateVariant}
        regionOptions={regions}
        regionLoadError={regionsLoadError}
      />
      <div className="border-t border-white/10 pt-6">
        <h2 className="mb-4 text-base font-medium">
          {t("expressions.form.originSection", "Origin")}
        </h2>
        <OriginFields
          values={values}
          errors={errors}
          updateField={handlers.updateField}
        />
      </div>
    </div>
  );
}

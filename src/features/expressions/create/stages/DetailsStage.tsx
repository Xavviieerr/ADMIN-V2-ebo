"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "../context";
import { useStageNavigation } from "../useStageNavigation";
import StageLayout from "../StageLayout";
import { DetailsFields } from "../../components/fields/details-fields";
import { OriginFields } from "../../components/fields/origin-fields";
import type { ExpressionStage } from "../stage-nav";

export default function DetailsStage({ stage }: { stage: ExpressionStage }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, errors, handlers, regions, regionsLoadError } =
    useCreateExpressionDraft();
  const onPrimary = useStageNavigation("details");

  if (stage !== "details") return null;

  return (
    <StageLayout
      stage="details"
      title={t("expressions.stages.details", "Expression details")}
      hint={t(
        "expressions.stages.detailsHint",
        "Core wording, kind, region, meaning, variants and origin.",
      )}
      onPrimary={onPrimary}
    >
      <div className="flex flex-col gap-6 rounded-md bg-gray-txt-100 p-4 md:p-8">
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
    </StageLayout>
  );
}

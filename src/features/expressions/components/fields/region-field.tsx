"use client";

import React, { useMemo } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { normalizeExpressionRegionNames } from "../../model/form";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
  ExpressionRegionOption,
} from "../../model/types";
import { FieldError } from "./field-error";

export function RegionField({
  values,
  errors,
  updateField,
  regionOptions,
  regionLoading = false,
  regionLoadError = null,
}: {
  values: ExpressionFormValues;
  errors: ExpressionFormErrors;
  updateField: <K extends keyof ExpressionFormValues>(
    key: K,
    value: ExpressionFormValues[K],
  ) => void;
  regionOptions: ExpressionRegionOption[];
  regionLoading?: boolean;
  regionLoadError?: string | null;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const regionNames = useMemo(
    () => normalizeExpressionRegionNames(regionOptions),
    [regionOptions],
  );
  const hasLegacyRegion =
    values.region !== "" && !regionNames.includes(values.region);
  const useTextFallback =
    Boolean(regionLoadError) ||
    (!regionLoading && regionNames.length === 0);

  const currentRegionLabel = t(
    "expressions.form.currentRegion",
    "{region} (current)",
  ).replace("{region}", values.region);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="expression-region" className="text-sm font-medium">
        {t("expressions.fields.region", "Region")} *
      </label>
      {useTextFallback ? (
        <>
          <input
            id="expression-region"
            type="text"
            value={values.region}
            onChange={(event) => updateField("region", event.target.value)}
            placeholder={t(
              "expressions.form.regionPlaceholder",
              "United States",
            )}
            className="input"
            aria-invalid={Boolean(errors.region)}
          />
          {regionLoadError && (
            <p role="alert" className="text-xs text-yellow-400">
              {t(
                "expressions.form.regionLoadError",
                "Couldn't load regions. You can still enter a region below.",
              )}
            </p>
          )}
        </>
      ) : (
        <select
          id="expression-region"
          className="input"
          value={values.region}
          onChange={(event) => updateField("region", event.target.value)}
          disabled={regionLoading}
          aria-invalid={Boolean(errors.region)}
        >
          <option value="" disabled>
            {regionLoading
              ? t("expressions.form.regionLoading", "Loading regions...")
              : t(
                  "expressions.form.regionSelectPlaceholder",
                  "Select a region",
                )}
          </option>
          {hasLegacyRegion && (
            <option value={values.region}>{currentRegionLabel}</option>
          )}
          {regionNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      )}
      <FieldError message={errors.region} />
    </div>
  );
}

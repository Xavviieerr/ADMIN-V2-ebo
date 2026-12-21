"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ExpressionFormValues } from "../../model/types";

export function VariantsField({
  values,
  updateField,
  updateVariant,
}: {
  values: ExpressionFormValues;
  updateField: <K extends keyof ExpressionFormValues>(
    key: K,
    value: ExpressionFormValues[K],
  ) => void;
  updateVariant: (index: number, value: string) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col gap-3 md:col-span-2">
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium">
          {t("expressions.fields.variants", "Variants")}
        </span>
        <span className="text-xs text-gray-400">
          {t(
            "expressions.form.variantsHint",
            "Add alternative wordings of this expression.",
          )}
        </span>
      </div>
      {values.variants.length > 0 && (
        <div className="flex flex-col gap-3">
          {values.variants.map((variant, index) => (
            <div key={index} className="flex items-center gap-2">
              <label htmlFor={`expression-variant-${index}`} className="sr-only">
                {t("expressions.fields.variants", "Variants")} {index + 1}
              </label>
              <input
                id={`expression-variant-${index}`}
                type="text"
                value={variant}
                onChange={(event) => updateVariant(index, event.target.value)}
                placeholder={t(
                  "expressions.form.variantPlaceholder",
                  "A stitch in time saves nine",
                )}
                className="input min-w-0 flex-1"
              />
              <button
                type="button"
                onClick={() =>
                  updateField(
                    "variants",
                    values.variants.filter((_, i) => i !== index),
                  )
                }
                className="secondary-btn shrink-0 text-red-300"
                aria-label={t("common.remove", "Remove")}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => updateField("variants", [...values.variants, ""])}
        className="secondary-btn flex w-fit items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        {t("expressions.form.addVariant", "Add variant")}
      </button>
    </div>
  );
}

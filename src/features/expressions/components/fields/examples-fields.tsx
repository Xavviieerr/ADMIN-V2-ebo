"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
} from "../../model/types";
import type { ExpressionFieldHandlers } from "./types";
import { FieldError } from "./field-error";

export function ExamplesFields({
  values,
  errors,
  handlers,
}: {
  values: ExpressionFormValues;
  errors: ExpressionFormErrors;
  handlers: ExpressionFieldHandlers;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { updateExample, removeExample, addExample } = handlers;

  return (
    <>
      {values.examples.length > 0 && (
        <div className="flex flex-col gap-4">
          {values.examples.map((row, index) => (
            <div
              key={index}
              className="flex min-w-0 flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground-50">
                  {t("expressions.detail.examples", "Examples")} #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeExample(index)}
                  className="secondary-btn flex items-center gap-2 text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("common.remove", "Remove")}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <label
                    htmlFor={`expression-example-type-${index}`}
                    className="text-xs text-gray-400"
                  >
                    {t("common.type", "Type")} *
                  </label>
                  <select
                    id={`expression-example-type-${index}`}
                    className="input"
                    value={row.type}
                    onChange={(event) =>
                      updateExample(index, {
                        type: event.target.value as "situation" | "dialogue",
                      })
                    }
                    aria-invalid={Boolean(errors[`examples.${index}.type`])}
                  >
                    <option value="situation">
                      {t("expressions.exampleTypes.situation", "Situation")}
                    </option>
                    <option value="dialogue">
                      {t("expressions.exampleTypes.dialogue", "Dialogue")}
                    </option>
                  </select>
                  <FieldError message={errors[`examples.${index}.type`]} />
                </div>
                <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                  <label
                    htmlFor={`expression-example-content-${index}`}
                    className="text-xs text-gray-400"
                  >
                    {t("expressions.form.exampleContent", "Content")} *
                  </label>
                  <textarea
                    id={`expression-example-content-${index}`}
                    rows={2}
                    value={row.content}
                    onChange={(event) =>
                      updateExample(index, {
                        content: event.target.value,
                      })
                    }
                    placeholder={t(
                      "expressions.form.exampleContentPlaceholder",
                      "An early start saves time",
                    )}
                    className="input resize-y"
                    aria-invalid={Boolean(errors[`examples.${index}.content`])}
                  />
                  <FieldError message={errors[`examples.${index}.content`]} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={addExample}
        className="secondary-btn flex w-fit items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        {t("expressions.form.addExample", "Add example")}
      </button>
    </>
  );
}

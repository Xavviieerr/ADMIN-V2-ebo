"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  EXPRESSION_TRANSLATION_LANGUAGES,
  LANGUAGE_LABEL_KEYS,
  type ExpressionLanguage,
} from "../../model/constants";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
} from "../../model/types";
import type { ExpressionFieldHandlers } from "./types";
import { FieldError } from "./field-error";

export function TranslationsFields({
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
  const { updateTranslation, removeTranslation, addTranslation } = handlers;
  const isRiddle = values.kind === "riddle";

  return (
    <>
      {values.translations.length > 0 && (
        <div className="flex flex-col gap-4">
          {values.translations.map((row, index) => {
            const languageOptions: string[] = [...EXPRESSION_TRANSLATION_LANGUAGES];
            if (row.language && !languageOptions.includes(row.language)) {
              languageOptions.push(row.language);
            }
            return (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground-50">
                    {t("expressions.form.translationRow", "Translation")} #
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeTranslation(index)}
                    className="secondary-btn flex items-center gap-2 text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("common.remove", "Remove")}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`expression-translation-language-${index}`}
                      className="text-xs text-gray-400"
                    >
                      {t("expressions.fields.language", "Language")} *
                    </label>
                    <select
                      id={`expression-translation-language-${index}`}
                      className="input"
                      value={row.language}
                      onChange={(event) =>
                        updateTranslation(index, {
                          language: event.target.value,
                        })
                      }
                    >
                      {languageOptions.map((language) => {
                        const labelKey =
                          LANGUAGE_LABEL_KEYS[language as ExpressionLanguage];
                        return (
                          <option key={language} value={language}>
                            {labelKey ? t(labelKey, language) : language}
                          </option>
                        );
                      })}
                    </select>
                    <FieldError
                      message={errors[`translations.${index}.language`]}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`expression-translation-meaning-${index}`}
                      className="text-xs text-gray-400"
                    >
                      {t("expressions.fields.meaning", "Meaning")} *
                    </label>
                    <input
                      id={`expression-translation-meaning-${index}`}
                      type="text"
                      value={row.meaning}
                      onChange={(event) =>
                        updateTranslation(index, {
                          meaning: event.target.value,
                        })
                      }
                      placeholder={t(
                        "expressions.form.translationMeaningPlaceholder",
                        "An early start saves time",
                      )}
                      className="input"
                    />
                    <FieldError
                      message={errors[`translations.${index}.meaning`]}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`expression-translation-literal-${index}`}
                      className="text-xs text-gray-400"
                    >
                      {t(
                        "expressions.fields.literalTranslation",
                        "Literal translation",
                      )}{" "}
                      *
                    </label>
                    <input
                      id={`expression-translation-literal-${index}`}
                      type="text"
                      value={row.literalTranslation}
                      onChange={(event) =>
                        updateTranslation(index, {
                          literalTranslation: event.target.value,
                        })
                      }
                      placeholder={t(
                        "expressions.form.translationLiteralPlaceholder",
                        "An early start saves time",
                      )}
                      className="input"
                    />
                    <FieldError
                      message={
                        errors[`translations.${index}.literalTranslation`]
                      }
                    />
                  </div>
                  {isRiddle && (
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`expression-translation-answer-${index}`}
                        className="text-xs text-gray-400"
                      >
                        {t("expressions.fields.answer", "Answer")}
                      </label>
                      <input
                        id={`expression-translation-answer-${index}`}
                        type="text"
                        value={row.answer}
                        onChange={(event) =>
                          updateTranslation(index, {
                            answer: event.target.value,
                          })
                        }
                        placeholder={t(
                          "expressions.form.translationAnswerPlaceholder",
                          "A stitch in time saves nine",
                        )}
                        className="input"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <button
        type="button"
        onClick={addTranslation}
        className="secondary-btn flex w-fit items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        {t("expressions.form.addTranslation", "Add translation")}
      </button>
    </>
  );
}

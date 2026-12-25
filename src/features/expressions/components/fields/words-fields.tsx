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
import { DictionaryWordPicker } from "./dictionary-word-picker";
import { FieldError } from "./field-error";

export function WordsFields({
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
  const { updateWord, removeWord, addWord } = handlers;

  return (
    <>
      {values.words.length > 0 && (
        <div className="flex flex-col gap-4">
          {values.words.map((row, index) => {
            const linkedWordId = row.linkedWordId.trim();
            const isManual = row.manualEntry && !linkedWordId;

            return (
              <div
                key={index}
                className="flex min-w-0 flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground-50">
                    {t("expressions.detail.words", "Words")} #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeWord(index)}
                    className="secondary-btn flex items-center gap-2 text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                    {t("common.remove", "Remove")}
                  </button>
                </div>

                {isManual ? (
                  <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex min-w-0 flex-col gap-1">
                        <label
                          htmlFor={`expression-word-word-${index}`}
                          className="text-xs text-gray-400"
                        >
                          {t("expressions.form.word", "Word")} *
                        </label>
                        <input
                          id={`expression-word-word-${index}`}
                          type="text"
                          value={row.word}
                          onChange={(event) =>
                            updateWord(index, { word: event.target.value })
                          }
                          placeholder={
                            index === 0
                              ? t(
                                  "expressions.form.firstWordPlaceholder",
                                  "A",
                                )
                              : t(
                                  "expressions.form.wordPlaceholder",
                                  "stitch",
                                )
                          }
                          className="input"
                          aria-invalid={Boolean(errors[`words.${index}.word`])}
                        />
                        <FieldError message={errors[`words.${index}.word`]} />
                      </div>
                      <div className="flex min-w-0 flex-col gap-1">
                        <label
                          htmlFor={`expression-word-pronunciation-${index}`}
                          className="text-xs text-gray-400"
                        >
                          {t("expressions.form.pronunciation", "Pronunciation")}
                        </label>
                        <input
                          id={`expression-word-pronunciation-${index}`}
                          type="text"
                          value={row.pronunciation}
                          onChange={(event) =>
                            updateWord(index, {
                              pronunciation: event.target.value,
                            })
                          }
                          className="input"
                        />
                        <FieldError
                          message={errors[`words.${index}.pronunciation`]}
                        />
                      </div>
                      <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                        <label
                          htmlFor={`expression-word-translation-${index}`}
                          className="text-xs text-gray-400"
                        >
                          {t("expressions.form.translation", "Translation")} *
                        </label>
                        <input
                          id={`expression-word-translation-${index}`}
                          type="text"
                          value={row.translation}
                          onChange={(event) =>
                            updateWord(index, {
                              translation: event.target.value,
                            })
                          }
                          placeholder={t(
                            "expressions.form.translationPlaceholder",
                            "Explain what this word means",
                          )}
                          className="input"
                          aria-invalid={Boolean(
                            errors[`words.${index}.translation`],
                          )}
                        />
                        <FieldError
                          message={errors[`words.${index}.translation`]}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateWord(index, {
                          linkedWordId: "",
                          word: "",
                          pronunciation: "",
                          translation: "",
                          manualEntry: false,
                        })
                      }
                      className="w-fit text-xs underline text-gray-300 hover:text-white"
                    >
                      {t(
                        "expressions.form.searchDictionaryInstead",
                        "Search dictionary instead",
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-col gap-1">
                    <label
                      htmlFor={`expression-word-linked-${index}`}
                      className="text-xs text-gray-400"
                    >
                      {t("expressions.form.dictionaryWord", "Dictionary word")} *
                    </label>
                    <DictionaryWordPicker
                      id={`expression-word-linked-${index}`}
                      value={row.linkedWordId}
                      selectedWord={row.word}
                      onChange={(selection) => {
                        if (selection) {
                          updateWord(index, {
                            linkedWordId: selection.id,
                            word: selection.word,
                            pronunciation: "",
                            translation: "",
                            manualEntry: false,
                          });
                        } else {
                          updateWord(index, {
                            linkedWordId: "",
                            word: "",
                            pronunciation: "",
                            translation: "",
                            manualEntry: false,
                          });
                        }
                      }}
                      onAddManual={() =>
                        updateWord(index, {
                          linkedWordId: "",
                          word: "",
                          pronunciation: "",
                          translation: "",
                          manualEntry: true,
                        })
                      }
                      error={errors[`words.${index}.linkedWordId`]}
                    />
                    <FieldError message={errors[`words.${index}.word`]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <button
        type="button"
        onClick={addWord}
        className="secondary-btn flex w-fit items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        {t("expressions.form.addWord", "Add word")}
      </button>
    </>
  );
}

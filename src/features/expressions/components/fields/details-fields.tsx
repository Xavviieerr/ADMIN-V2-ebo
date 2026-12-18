"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { EXPRESSION_KINDS, KIND_LABEL_KEYS } from "../../model/constants";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
  ExpressionRegionOption,
} from "../../model/types";
import { FieldError } from "./field-error";
import { RegionField } from "./region-field";
import { VariantsField } from "./variants-field";

export function DetailsFields({
  values,
  errors,
  updateField,
  updateVariant,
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
  updateVariant: (index: number, value: string) => void;
  regionOptions: ExpressionRegionOption[];
  regionLoading?: boolean;
  regionLoadError?: string | null;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const isRiddle = values.kind === "riddle";

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-2 md:col-span-2">
        <label htmlFor="expression-text" className="text-sm font-medium">
          {t("expressions.fields.expression", "Expression")} *
        </label>
        <textarea
          id="expression-text"
          rows={2}
          value={values.text}
          onChange={(event) => updateField("text", event.target.value)}
          placeholder={t(
            "expressions.form.textPlaceholder",
            "e.g. A stitch in time saves nine",
          )}
          className="input resize-y"
          aria-invalid={Boolean(errors.text)}
        />
        <FieldError message={errors.text} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="expression-kind" className="text-sm font-medium">
          {t("expressions.fields.kind", "Kind")} *
        </label>
        <select
          id="expression-kind"
          className="input"
          value={values.kind}
          onChange={(event) =>
            updateField(
              "kind",
              event.target.value as ExpressionFormValues["kind"],
            )
          }
          aria-invalid={Boolean(errors.kind)}
        >
          {EXPRESSION_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {t(KIND_LABEL_KEYS[kind], kind)}
            </option>
          ))}
        </select>
        <FieldError message={errors.kind} />
      </div>

      <RegionField
        values={values}
        errors={errors}
        updateField={updateField}
        regionOptions={regionOptions}
        regionLoading={regionLoading}
        regionLoadError={regionLoadError}
      />

      <div className="flex flex-col gap-2 md:col-span-2">
        <label htmlFor="expression-meaning" className="text-sm font-medium">
          {t("expressions.fields.meaning", "Meaning")} *
        </label>
        <textarea
          id="expression-meaning"
          rows={3}
          value={values.meaning}
          onChange={(event) => updateField("meaning", event.target.value)}
          placeholder={t(
            "expressions.form.meaningPlaceholder",
            "Explain what the expression means",
          )}
          className="input resize-y"
          aria-invalid={Boolean(errors.meaning)}
        />
        <FieldError message={errors.meaning} />
      </div>

      {isRiddle && (
        <div className="flex flex-col gap-2 md:col-span-2">
          <label htmlFor="expression-answer" className="text-sm font-medium">
            {t("expressions.fields.answer", "Answer")}
          </label>
          <input
            id="expression-answer"
            type="text"
            value={values.answer}
            onChange={(event) => updateField("answer", event.target.value)}
            placeholder={t(
              "expressions.form.answerPlaceholder",
              "Answer to the riddle",
            )}
            className="input"
            aria-invalid={Boolean(errors.answer)}
          />
          <FieldError message={errors.answer} />
        </div>
      )}

      <VariantsField
        values={values}
        updateField={updateField}
        updateVariant={updateVariant}
      />

      {/*
        AUDIO FIELDS: intentionally disabled for now.
        Uncomment the audio fields below and the matching commented lines in
        model/types.ts and model/form.ts when audio support is needed again.

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 md:grid-cols-3 md:col-span-2">
          <div className="flex flex-col gap-2 md:col-span-2">
            <label htmlFor="expression-audio-url" className="text-sm font-medium">
              {t("expressions.form.audioUrl", "Audio URL")}
            </label>
            <input
              id="expression-audio-url"
              type="text"
              value={values.audioUrl}
              onChange={(event) => updateField("audioUrl", event.target.value)}
              placeholder={t(
                "expressions.form.audioUrlPlaceholder",
                "https://example.com/audio.mp3",
              )}
              className="input"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="expression-audio-duration" className="text-sm font-medium">
              {t("expressions.fields.duration", "Duration")}
            </label>
            <input
              id="expression-audio-duration"
              type="number"
              min={0}
              step="any"
              value={values.audioDurationSeconds}
              onChange={(event) =>
                updateField("audioDurationSeconds", event.target.value)
              }
              className="input"
            />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <label htmlFor="expression-speaker" className="text-sm font-medium">
              {t("expressions.fields.speaker", "Speaker")}
            </label>
            <input
              id="expression-speaker"
              type="text"
              value={values.speakerName}
              onChange={(event) => updateField("speakerName", event.target.value)}
              placeholder={t("expressions.form.speakerPlaceholder", "Speaker name")}
              className="input"
            />
          </div>
        </div>
      */}
    </div>
  );
}

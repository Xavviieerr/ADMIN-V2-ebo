"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useGetSingleWordQuery } from "@/slice/requestSlice";
import {
  KIND_LABEL_KEYS,
  LANGUAGE_LABEL_KEYS,
  type ExpressionLanguage,
} from "../model/constants";
import { useCreateExpressionDraft } from "./context";

function SummaryCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-md bg-gray-txt-100 px-4 py-5">
      <h2 className="text-base font-medium">{title}</h2>
      {children}
    </section>
  );
}

function LinkedWordLabel({ id }: { id: string }) {
  const { data, isLoading } = useGetSingleWordQuery({ id });
  const word = data?.data;
  if (word) {
    const gloss = (word.efaEng ?? [])
      .map((entry) => entry.otaWord)
      .filter((entry): entry is string => Boolean(entry))
      .join(", ");
    return (
      <span className="break-words">
        {word.ota}
        {gloss ? ` — ${gloss}` : ""}
      </span>
    );
  }
  if (isLoading) return <span>{id}</span>;
  return <span>{id}</span>;
}

function Row({ label, value }: { label: string; value?: React.ReactNode | null }) {
  if (!value) return null;
  return (
    <div className="flex min-w-0 flex-col gap-0.5 text-sm sm:flex-row sm:gap-3">
      <span className="shrink-0 text-xs text-gray-400 sm:w-36 sm:text-sm">
        {label}
      </span>
      <span className="min-w-0 break-words whitespace-pre-wrap text-gray-100">
        {value}
      </span>
    </div>
  );
}

export default function PreviewSummary() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { values, themes } = useCreateExpressionDraft();

  const selectedThemeNames = themes
    .filter((theme) => values.themeIds.includes(theme.id))
    .map((theme) => theme.name || theme.slug);
  const isRiddle = values.kind === "riddle";

  return (
    <div className="flex flex-col gap-4">
      <SummaryCard title={t("expressions.stages.details", "Expression details")}>
        <div className="flex flex-col gap-2">
          <Row
            label={t("expressions.fields.expression", "Expression")}
            value={values.text || t("expressions.stages.untitled", "Untitled expression")}
          />
          <Row
            label={t("expressions.fields.kind", "Kind")}
            value={t(KIND_LABEL_KEYS[values.kind], values.kind)}
          />
          <Row
            label={t("expressions.fields.region", "Region")}
            value={values.region.trim()}
          />
          <Row
            label={t("expressions.fields.meaning", "Meaning")}
            value={values.meaning.trim()}
          />
          {isRiddle && (
            <Row
              label={t("expressions.fields.answer", "Answer")}
              value={values.answer.trim()}
            />
          )}
          {values.variants.filter((variant) => variant.trim()).length > 0 && (
            <Row
              label={t("expressions.fields.variants", "Variants")}
              value={values.variants
                .filter((variant) => variant.trim())
                .join("; ")}
            />
          )}
          <Row
            label={t("expressions.fields.originFolktale", "Origin folktale")}
            value={values.originFolktaleId.trim()}
          />
          <Row
            label={t("expressions.fields.originNote", "Origin note")}
            value={values.originNote.trim()}
          />
        </div>
      </SummaryCard>

      <SummaryCard title={t("expressions.stages.themes", "Themes")}>
        {selectedThemeNames.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {selectedThemeNames.map((name) => (
              <span
                key={name}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs"
              >
                {name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            {t("expressions.stages.noThemesSelected", "No themes selected.")}
          </p>
        )}
      </SummaryCard>

      <SummaryCard title={t("expressions.stages.translations", "Translations")}>
        {values.translations.length > 0 ? (
          <div className="flex flex-col gap-3">
            {values.translations.map((row, index) => (
              <div
                key={index}
                className="flex flex-col gap-1 rounded border border-white/10 bg-white/[0.02] p-3"
              >
                <Row
                  label={t("expressions.fields.language", "Language")}
                  value={t(
                    LANGUAGE_LABEL_KEYS[row.language as ExpressionLanguage] ??
                      row.language,
                    row.language,
                  )}
                />
                <Row
                  label={t("expressions.fields.meaning", "Meaning")}
                  value={row.meaning.trim()}
                />
                <Row
                  label={t(
                    "expressions.fields.literalTranslation",
                    "Literal translation",
                  )}
                  value={row.literalTranslation.trim()}
                />
                {isRiddle && (
                  <Row
                    label={t("expressions.fields.answer", "Answer")}
                    value={row.answer.trim()}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            {t("expressions.stages.noTranslations", "No translations added.")}
          </p>
        )}
      </SummaryCard>

      <SummaryCard title={t("expressions.stages.words", "Words")}>
        {values.words.length > 0 ? (
          <div className="flex flex-col gap-2">
            {values.words.map((row, index) => (
              <div
                key={index}
                className="flex flex-col gap-1 rounded border border-white/10 bg-white/[0.02] p-3"
              >
                <Row label={t("expressions.form.word", "Word")} value={row.word} />
                <Row
                  label={t("expressions.form.pronunciation", "Pronunciation")}
                  value={row.pronunciation}
                />
                <Row
                  label={t("expressions.form.translation", "Translation")}
                  value={row.translation}
                />
                <Row
                  label={t(
                    "expressions.form.dictionaryWord",
                    "Dictionary word",
                  )}
                  value={row.linkedWordId ? <LinkedWordLabel id={row.linkedWordId} /> : null}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            {t("expressions.stages.noWords", "No words added.")}
          </p>
        )}
      </SummaryCard>

      <SummaryCard title={t("expressions.stages.examples", "Examples")}>
        {values.examples.length > 0 ? (
          <div className="flex flex-col gap-2">
            {values.examples.map((row, index) => (
              <div
                key={index}
                className="flex flex-col gap-1 rounded border border-white/10 bg-white/[0.02] p-3"
              >
                <Row
                  label={t("common.type", "Type")}
                  value={t(
                    `expressions.exampleTypes.${row.type}`,
                    row.type,
                  )}
                />
                <Row
                  label={t("expressions.form.exampleContent", "Content")}
                  value={row.content}
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            {t("expressions.stages.noExamples", "No examples added.")}
          </p>
        )}
      </SummaryCard>
    </div>
  );
}

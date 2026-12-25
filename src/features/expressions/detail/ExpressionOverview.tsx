"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  EXAMPLE_TYPE_LABEL_KEYS,
  LANGUAGE_LABEL_KEYS,
  type ExpressionLanguage,
} from "../model/constants";
import {
  formatDateTime,
  // AUDIO: disabled for now — uncomment when audio UI is re-enabled.
  // formatDuration,
  formatNumber,
  humanizeValue,
} from "../model/format";
import type { ExpressionDetail } from "../model/types";
import { getExpressionActorLabel } from "../model/actors";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/5 py-2 last:border-0 sm:flex-row sm:items-start sm:gap-4">
      <span className="shrink-0 text-sm text-gray-400 sm:w-44">{label}</span>
      <span className="break-words text-sm text-gray-100">{children}</span>
    </div>
  );
}

function languageLabel(
  language: string | undefined,
  t: (key: string, fallback?: string) => string,
): string {
  if (!language) return "—";
  const key = LANGUAGE_LABEL_KEYS[language as ExpressionLanguage];
  return key ? t(key, humanizeValue(language)) : humanizeValue(language);
}

function wordTranslationText(translation: {
  gloss?: string | null;
  translation?: string | null;
  meaning?: string | null;
}): string {
  return translation.gloss ?? translation.translation ?? translation.meaning ?? "";
}

const ExpressionOverview = ({
  data,
  submittedByName,
  approvedByName,
  rejectedByName,
}: {
  data: ExpressionDetail;
  submittedByName?: string | null;
  approvedByName?: string | null;
  rejectedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const notSpecified = t("expressions.detail.notSpecified", "Not specified");
  // AUDIO: disabled for now — uncomment when audio UI is re-enabled.
  // const duration = formatDuration(data.audioDurationSeconds);
  const words = [...(data.words ?? [])].sort((a, b) => a.position - b.position);
  const examples = [...(data.examples ?? [])].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
        <section className="flex flex-col gap-1 rounded-md bg-gray-txt-100 px-4 py-6 md:col-span-3 md:px-8">
          <h2 className="mb-2 text-lg font-medium">
            {t("expressions.detail.overview", "Expression details")}
          </h2>
          <Row label={t("expressions.fields.expression", "Expression")}>
            {data.text || notSpecified}
          </Row>
          <Row label={t("expressions.fields.kind", "Kind")}>
            {humanizeValue(data.kind)}
          </Row>
          <Row label={t("expressions.fields.meaning", "Meaning")}>
            {data.meaning || notSpecified}
          </Row>
          {data.answer && (
            <Row label={t("expressions.fields.answer", "Answer")}>
              {data.answer}
            </Row>
          )}
          <Row label={t("expressions.fields.variants", "Variants")}>
            {(data.variants ?? []).length > 0 ? (
              <ul className="list-inside list-disc space-y-1">
                {(data.variants ?? []).map((variant, index) => (
                  <li key={`${variant}-${index}`}>{variant}</li>
                ))}
              </ul>
            ) : (
              notSpecified
            )}
          </Row>
          <Row label={t("expressions.fields.region", "Region")}>
            {data.region || notSpecified}
          </Row>
          {/* AUDIO: disabled for now — uncomment speaker field when re-enabled.
          <Row label={t("expressions.fields.speaker", "Speaker")}>
            {data.speakerName || notSpecified}
          </Row>
          */}
          <Row label={t("expressions.fields.originFolktale", "Origin folktale")}>
            {data.originFolktaleId || notSpecified}
          </Row>
          <Row label={t("expressions.fields.originNote", "Origin note")}>
            {data.originNote || notSpecified}
          </Row>
        </section>

        <div className="flex flex-col gap-6 md:col-span-2">
          {/* AUDIO: disabled for now — uncomment this section when audio UI is re-enabled.
          <section className="flex flex-col gap-3 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
            <h2 className="text-lg font-medium">{t("common.audio", "Audio")}</h2>
            {data.audioUrl ? (
              <>
                <audio
                  controls
                  preload="metadata"
                  src={data.audioUrl}
                  className="w-full"
                >
                  {t("expressions.detail.noAudio", "No audio attached.")}
                </audio>
                <div className="flex flex-col gap-1 text-sm text-gray-300">
                  {duration && (
                    <span>
                      {t("expressions.fields.duration", "Duration")}: {duration}
                    </span>
                  )}
                  {data.speakerName && (
                    <span>
                      {t("expressions.fields.speaker", "Speaker")}: {data.speakerName}
                    </span>
                  )}
                </div>
                <a
                  href={data.audioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-xs text-foreground-50 underline"
                >
                  {data.audioUrl}
                </a>
              </>
            ) : (
              <p className="text-sm text-gray-400">
                {t("expressions.detail.noAudio", "No audio attached.")}
              </p>
            )}
          </section>
          */}

          <section className="flex flex-col gap-1 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
            <div className="mb-2 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs">
                {t("expressions.fields.views", "Views")}: {formatNumber(data.viewCount)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs">
                {t("expressions.fields.plays", "Plays")}: {formatNumber(data.playCount)}
              </span>
            </div>
            <Row label={t("expressions.fields.submittedBy", "Submitted by")}>
              {submittedByName ||
                getExpressionActorLabel(data.submittedBy) ||
                data.submittedById ||
                notSpecified}
            </Row>
            <Row label={t("common.created", "Created")}>
              {formatDateTime(data.createdAt)}
            </Row>
            <Row label={t("expressions.fields.approvedBy", "Approved by")}>
              {data.approvedBy
                ? approvedByName ||
                  getExpressionActorLabel(data.approvedBy) ||
                  notSpecified
                : notSpecified}
            </Row>
            <Row label={t("expressions.fields.approvedAt", "Approved on")}>
              {data.approvedAt ? formatDateTime(data.approvedAt) : notSpecified}
            </Row>
            <Row label={t("expressions.fields.rejectedBy", "Rejected by")}>
              {data.rejectedBy
                ? rejectedByName ||
                  getExpressionActorLabel(data.rejectedBy) ||
                  notSpecified
                : notSpecified}
            </Row>
            <Row label={t("expressions.fields.rejectionReason", "Reason for rejection")}>
              {data.rejectionReason || notSpecified}
            </Row>
          </section>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
          <h2 className="text-lg font-medium">
            {t("expressions.detail.translations", "Translations")}
          </h2>
          {(data.translations ?? []).length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("expressions.detail.noTranslations", "No translations yet.")}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {(data.translations ?? []).map((translation, index) => (
                <div
                  key={translation.id ?? `${translation.language}-${index}`}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
                >
                  <p className="mb-2 text-sm font-medium text-foreground-50">
                    {languageLabel(translation.language, t)}
                  </p>
                  {translation.meaning && (
                    <Row label={t("expressions.fields.meaning", "Meaning")}>
                      {translation.meaning}
                    </Row>
                  )}
                  {translation.literalTranslation && (
                    <Row
                      label={t(
                        "expressions.fields.literalTranslation",
                        "Literal translation",
                      )}
                    >
                      {translation.literalTranslation}
                    </Row>
                  )}
                  {translation.answer && (
                    <Row label={t("expressions.fields.answer", "Answer")}>
                      {translation.answer}
                    </Row>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8">
          <h2 className="text-lg font-medium">
            {t("expressions.detail.words", "Words")}
          </h2>
          {words.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("expressions.detail.noWords", "No words added yet.")}
            </p>
          ) : (
            <ol className="flex flex-col gap-3">
              {words.map((word) => (
                <li
                  key={word.id}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm text-gray-500">{word.position}.</span>
                    <span className="font-medium text-white">{word.word}</span>
                    {word.pronunciation && (
                      <span className="text-xs text-gray-400">
                        [{word.pronunciation}]
                      </span>
                    )}
                  </div>
                  {word.linkedWordId && (
                    <p className="mt-1 break-all text-xs text-gray-400">
                      {word.linkedWordId}
                    </p>
                  )}
                  {(word.translations ?? []).length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-gray-300">
                      {(word.translations ?? []).map((translation, index) => (
                        <li key={translation.id ?? `${translation.language}-${index}`}>
                          {languageLabel(translation.language, t)}:{" "}
                          {wordTranslationText(translation) || "—"}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8 lg:col-span-2">
          <h2 className="text-lg font-medium">
            {t("expressions.detail.examples", "Examples")}
          </h2>
          {examples.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("expressions.detail.noExamples", "No examples added yet.")}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {examples.map((example) => (
                <div
                  key={example.id}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-gray-300">
                      {t(
                        EXAMPLE_TYPE_LABEL_KEYS[example.type] ?? "",
                        humanizeValue(example.type),
                      )}
                    </span>
                    <span className="text-xs text-gray-500">#{example.order}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-gray-100">
                    {example.content}
                  </p>
                  {(example.translations ?? []).length > 0 && (
                    <ul className="mt-3 space-y-1 border-t border-white/10 pt-2 text-xs text-gray-400">
                      {(example.translations ?? []).map((translation, index) => (
                        <li key={translation.id ?? `${translation.language}-${index}`}>
                          {languageLabel(translation.language, t)}:{" "}
                          {translation.content ?? translation.translation ?? "—"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-md bg-gray-txt-100 px-4 py-6 md:px-8 lg:col-span-2">
          <h2 className="text-lg font-medium">
            {t("expressions.detail.themes", "Themes")}
          </h2>
          {(data.themes ?? []).length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("expressions.detail.noThemes", "No themes attached.")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(data.themes ?? []).map((theme) => (
                <span
                  key={theme.id}
                  title={theme.description ?? undefined}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm"
                >
                  {theme.name || theme.slug}
                </span>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ExpressionOverview;

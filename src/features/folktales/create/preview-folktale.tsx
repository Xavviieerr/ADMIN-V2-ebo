"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { Loader } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { folktaleTypeOption } from "../model/constants";
import { FOLKTALE_VALIDATION_EN } from "../model/validation";
import { collectStageIssues } from "./stage-status";
import { useAddFolktaleDraft } from "./context";
import { folktaleStageHref, type FolktaleStage } from "./stage-nav";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 sm:w-44 shrink-0">{label}</span>
      <span className="text-sm text-gray-100 break-words">{value}</span>
    </div>
  );
}

export default function PreviewFolktale({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    core,
    illustrations,
    characters,
    glossary,
    formError,
    formErrorStage,
    saving,
    submit,
    clearFormError,
  } = useAddFolktaleDraft();

  if (stage !== "preview") return null;

  const typeOption = folktaleTypeOption(core.type);
  const typeLabel =
    typeOption && typeOption.value
      ? t(typeOption.labelKey ?? typeOption.value, typeOption.label)
      : t("folktales.detail.notSpecified", "Not specified");

  const issues = collectStageIssues(
    core,
    illustrations,
    characters,
    glossary,
  );

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.preview", "Preview")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.previewHint",
              "Check everything below. Creating the folktale sends the details, story, illustrations, characters and glossary in one request and saves it as a draft.",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader className="animate-spin" size={16} />}
          {t("folktales.form.create", "Create draft")}
        </button>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      {issues.length > 0 && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-red-400/40 bg-red-400/10 p-3 text-xs text-red-200"
        >
          <p className="font-medium">
            {t(
              "folktales.stages.blockedTitle",
              "Fix these before you can create the draft",
            )}
          </p>
          <ul className="mt-2 flex flex-col gap-1">
            {issues.map((issue) => (
              <li key={`${issue.stage}-${issue.field}`}>
                <button
                  type="button"
                  onClick={() => router.push(folktaleStageHref(issue.stage))}
                  className="text-left underline hover:text-white"
                >
                  {t(`folktales.stages.${issue.stage}`, issue.stage)}:{" "}
                  {t(
                    issue.messageKey,
                    FOLKTALE_VALIDATION_EN[issue.messageKey] ?? issue.messageKey,
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {formError && formErrorStage && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => router.push(folktaleStageHref(formErrorStage))}
            className="secondary-btn text-sm"
          >
            {t("folktales.stages.goToStage", "Go to the section to fix")}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-6 mt-8">
        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("folktales.stages.details", "Story identity")}
          </h3>
          <div className="flex flex-col">
            <Row label={t("folktales.form.title", "Title")} value={core.title || "—"} />
            <Row
              label={t("folktales.form.localTitle", "Local title")}
              value={core.localTitle || "—"}
            />
            <Row label={t("folktales.form.type", "Type")} value={typeLabel} />
            <Row
              label={t("folktales.form.summary", "Summary")}
              value={core.summary || "—"}
            />
            <Row
              label={t("folktales.form.region", "Region")}
              value={core.region || "—"}
            />
            <Row
              label={t("folktales.form.collectedYear", "Year collected")}
              value={core.collectedYear || "—"}
            />
            <Row
              label={t("folktales.form.sourceNote", "Source note")}
              value={core.sourceNote || "—"}
            />
          </div>
        </section>

        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("folktales.stages.story", "The story")}
          </h3>
          <p className="whitespace-pre-wrap text-sm text-gray-100">
            {core.body || "—"}
          </p>
          {core.moral && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-sm text-gray-400 mb-1">
                {t("folktales.form.moral", "Moral or lesson")}
              </p>
              <p className="text-sm text-gray-100 whitespace-pre-wrap">{core.moral}</p>
            </div>
          )}
        </section>

        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("folktales.stages.media", "Media & credits")}
          </h3>
          {core.coverImage ? (
            <a
              href={core.coverImage}
              target="_blank"
              rel="noreferrer"
              className="block aspect-[4/3] w-full max-w-xs rounded-md overflow-hidden bg-black/20 mb-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={core.coverImage}
                alt={core.title || "Cover"}
                className="h-full w-full object-contain"
              />
            </a>
          ) : (
            <p className="text-sm text-gray-400 mb-4">
              {t("folktales.detail.noMedia", "No cover image attached")}
            </p>
          )}
          {core.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {core.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 rounded-full text-xs border border-white/15"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-col">
            {/* Audio is temporarily hidden until upload support ships.
            <Row
              label={t("folktales.form.audioUrl", "Audio URL")}
              value={core.audioUrl || "—"}
            />
            */}
            <Row
              label={t("folktales.form.storytellerName", "Storyteller")}
              value={core.storytellerName || "—"}
            />
            <Row
              label={t("folktales.form.narratorName", "Narrator")}
              value={core.narratorName || "—"}
            />
          </div>
        </section>

        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("folktales.stages.illustrations", "Illustrations")} (
            {illustrations.length})
          </h3>
          {illustrations.length === 0 ? (
            <p className="text-sm text-gray-400">
              {t("folktales.form.noIllustrations", "No illustrations added.")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {illustrations.map((item, index) => (
                <div
                  key={item.key}
                  className="w-36 rounded-md border border-white/10 overflow-hidden bg-black/20"
                >
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.altText || `Illustration ${index + 1}`}
                      className="h-24 w-full object-cover"
                    />
                  ) : (
                    <div className="h-24 w-full flex items-center justify-center text-xs text-red-300">
                      {t("folktales.form.imageMissing", "No image")}
                    </div>
                  )}
                  <p className="p-2 text-xs text-gray-300 truncate">
                    {item.caption ||
                      `${t("folktales.form.illustrationNumber", "Illustration")} ${index + 1}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
          <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
            <h3 className="font-medium text-lg mb-4">
              {t("folktales.stages.characters", "Characters")} (
              {characters.length})
            </h3>
            {characters.length === 0 ? (
              <p className="text-sm text-gray-400">
                {t("folktales.form.noCharacters", "No characters added.")}
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {characters.map((item) => (
                  <li key={item.key} className="flex justify-between gap-3">
                    <span>{item.name || "—"}</span>
                    <span className="text-gray-400">{item.role || "—"}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
            <h3 className="font-medium text-lg mb-4">
              {t("folktales.stages.glossary", "Glossary")} ({glossary.length})
            </h3>
            {glossary.length === 0 ? (
              <p className="text-sm text-gray-400">
                {t("folktales.form.noGlossary", "No glossary terms added.")}
              </p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {glossary.map((item) => (
                  <li key={item.key}>
                    <span className="font-medium">{item.term || "—"}</span>
                    {item.linkedWordLabel && (
                      <span className="text-gray-400"> — {item.linkedWordLabel}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="flex max-sm:flex-col gap-4 mt-6">
        <button
          type="button"
          onClick={() => router.push(folktaleStageHref("glossary"))}
          className="secondary-btn"
        >
          {t("folktales.stages.backToGlossary", "Back to glossary")}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader className="animate-spin" size={16} />}
          {t("folktales.form.create", "Create draft")}
        </button>
      </div>
    </div>
  );
}

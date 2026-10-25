"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ErrorWidget } from "@/features/shared";
import { Loader } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { customCategoryOption } from "../model/constants";
import { useAddCustomDraft } from "./context";
import { customStageHref, type CustomStage } from "./stage-nav";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 sm:w-44 shrink-0">{label}</span>
      <span className="text-sm text-gray-100 break-words">{value}</span>
    </div>
  );
}

export default function PreviewCustom({ stage }: { stage: CustomStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { core, sections, errors, formError, saving, submit, clearFormError } =
    useAddCustomDraft();

  if (stage !== "preview") return null;

  const category = customCategoryOption(core.category);
  const categoryLabel =
    category && category.value
      ? t(category.labelKey, category.label)
      : t("customs.detail.notSpecified", "Not specified");

  const yesNo = (value: string) => {
    if (value === "true") return t("customs.detail.yes", "Yes");
    if (value === "false") return t("customs.detail.no", "No");
    return t("customs.detail.notSpecified", "Not specified");
  };

  const hasBasicErrors = Boolean(
    errors.core.title || errors.core.category || errors.core.shortDescription,
  );
  const hasMediaErrors = Boolean(errors.core.videoUrls);
  const hasSectionErrors = Boolean(
    errors.form || Object.keys(errors.sections).length > 0,
  );

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("customs.stages.preview", "Preview")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "customs.stages.previewHint",
              "Review everything below. Creating the custom sends the details, sections, and entries in one request.",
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
          {t("customs.form.create", "Create Custom")}
        </button>
      </div>

      <ErrorWidget message={formError} action={clearFormError} />

      {formError && (hasBasicErrors || hasMediaErrors || hasSectionErrors) && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
          {hasBasicErrors && (
            <button
              type="button"
              onClick={() => router.push(customStageHref("basicDetails"))}
              className="secondary-btn text-sm"
            >
              {t("customs.stages.fixBasic", "Fix Basic Details")}
            </button>
          )}
          {hasMediaErrors && (
            <button
              type="button"
              onClick={() => router.push(customStageHref("media"))}
              className="secondary-btn text-sm"
            >
              {t("customs.stages.fixMedia", "Fix Media & Metadata")}
            </button>
          )}
          {hasSectionErrors && (
            <button
              type="button"
              onClick={() => router.push(customStageHref("sections"))}
              className="secondary-btn text-sm"
            >
              {t("customs.stages.fixSections", "Fix Sections & Entries")}
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-6 mt-8">
        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("customs.stages.basicDetails", "Basic Details")}
          </h3>
          <div className="flex flex-col">
            <Row label={t("customs.form.title", "Title")} value={core.title || "—"} />
            <Row
              label={t("customs.form.localTitle", "Local title")}
              value={core.localTitle || "—"}
            />
            <Row label={t("customs.form.category", "Category")} value={categoryLabel} />
            <Row
              label={t("customs.form.subCategory", "Subcategory")}
              value={core.subCategory || "—"}
            />
            <Row
              label={t("customs.form.shortDescription", "Short description")}
              value={core.shortDescription || "—"}
            />
            <Row
              label={t("customs.form.introDescription", "Introduction")}
              value={core.introDescription || "—"}
            />
            <Row label={t("customs.form.region", "Region")} value={core.region || "—"} />
            <Row label={t("customs.form.season", "Season")} value={core.season || "—"} />
            <Row label={t("customs.form.period", "Period")} value={core.period || "—"} />
            <Row
              label={t("customs.form.historicalOrigin", "Historical origin")}
              value={core.historicalOrigin || "—"}
            />
            <Row
              label={t("customs.form.isStillPracticed", "Still practiced")}
              value={yesNo(core.isStillPracticed)}
            />
            <Row
              label={t("customs.form.modernAdaptation", "Modern adaptation")}
              value={yesNo(core.modernAdaptation)}
            />
          </div>
        </section>

        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("customs.stages.media", "Media & Metadata")}
          </h3>
          {core.coverImage && (
            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">
                {t("customs.form.coverImage", "Cover image")}
              </p>
              <a
                href={core.coverImage}
                target="_blank"
                rel="noreferrer"
                className="block aspect-[4/3] w-full max-w-xs rounded-md overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={core.coverImage}
                  alt={t("customs.form.coverImage", "Cover image")}
                  className="h-full w-full object-cover"
                />
              </a>
            </div>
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
          {core.images.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">
                {t("customs.form.gallery", "Gallery images")}
              </p>
              <div className="flex flex-wrap gap-2">
                {core.images.map((url, index) => (
                  <a
                    key={`${url}-${index}`}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-20 w-20 rounded-md overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`${t("customs.form.gallery", "Gallery images")} ${
                        index + 1
                      }`}
                      className="h-full w-full object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
          {core.videoUrls.length > 0 && (
            <div>
              <p className="text-sm text-gray-400 mb-2">
                {t("customs.form.videoUrls", "Video URLs")}
              </p>
              <div className="flex flex-col gap-1">
                {core.videoUrls.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-300 underline break-all"
                  >
                    {url}
                  </a>
                ))}
              </div>
            </div>
          )}
          {core.tags.length === 0 &&
            !core.coverImage &&
            core.images.length === 0 &&
            core.videoUrls.length === 0 && (
              <p className="text-sm text-gray-400">
                {t("customs.detail.noMedia", "No media attached")}
              </p>
            )}
        </section>

        <section className="bg-secondary-bg rounded-lg p-4 sm:p-6">
          <h3 className="font-medium text-lg mb-4">
            {t("customs.stages.sections", "Sections & Entries")}
          </h3>
          {sections.length === 0 ? (
            <p className="text-sm text-red-400" role="alert">
              {t("customs.validation.sectionRequired", "Add at least one section")}
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {sections.map((section, sectionIndex) => (
                <div
                  key={section.key}
                  className="rounded-md border border-white/10 p-4 flex flex-col gap-3"
                >
                  <div>
                    <h4 className="font-medium">
                      {section.title ||
                        `${t("customs.detail.section", "Section")} ${
                          sectionIndex + 1
                        }`}
                    </h4>
                    {section.overview && (
                      <p className="text-sm text-gray-300 whitespace-pre-wrap mt-1">
                        {section.overview}
                      </p>
                    )}
                  </div>

                  {section.entries.length === 0 ? (
                    <p className="text-sm text-gray-400">
                      {t("customs.form.noEntriesYet", "No entries yet.")}
                    </p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {section.entries.map((entry, entryIndex) => (
                        <div
                          key={entry.key}
                          className="rounded-md border border-white/10 p-3"
                        >
                          <p className="font-medium">
                            {entry.title ||
                              `${t("customs.detail.entry", "Entry")} ${
                                entryIndex + 1
                              }`}
                          </p>
                          <p className="text-sm text-gray-300 whitespace-pre-wrap mt-1">
                            {entry.content}
                          </p>
                          {entry.photos.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {entry.photos.map((url, index) => (
                                <a
                                  key={`${url}-${index}`}
                                  href={url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="h-16 w-16 rounded-md overflow-hidden"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={url}
                                    alt={`${entry.title} ${index + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="flex max-sm:flex-col gap-4 mt-6">
        <button
          type="button"
          onClick={() => router.push(customStageHref("sections"))}
          className="secondary-btn"
        >
          {t("customs.stages.backToSections", "Back to sections")}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader className="animate-spin" size={16} />}
          {t("customs.form.create", "Create Custom")}
        </button>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import RepeatSection from "./repeat-section";
import StageHeader from "./stage-header";
import ChapterForm from "./biography/chapter-form";
import SectionEntries from "./biography/section-entries";
import StepHint from "./biography/step-hint";
import { useBiographySections } from "./biography/useBiographySections";
import { stageHref } from "./stage-nav";
import type { BiographySection } from "../model/types";

const BiographyStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    sections,
    setSections,
    title,
    setTitle,
    overview,
    setOverview,
    editingIndex,
    reset,
    commit,
    edit,
    validate,
  } = useBiographySections();

  return (
    <>
      {stage === "biography" && (
        <div className="dark-box w-full">
          <StageHeader
            titleKey="figures.stages.biography"
            titleFallback="Biography"
            hintKey="figures.form.biographyHint"
            hintFallback="Tell the story in chapters. A chapter is a heading with a short intro, and holds one or more entries."
            onDone={() => router.push(stageHref("family"))}
          />

          <div className="flex flex-col gap-6 w-full mt-8">
            {/* Step 1 — chapters */}
            <StepHint
              step={1}
              title={t("figures.form.stepChapterTitle", "Add a chapter")}
              hint={t(
                "figures.form.stepChapterHint",
                "Each chapter is a heading with a short intro — for example “Early Life” or “Career”.",
              )}
            />

            <RepeatSection<BiographySection>
              title={t("figures.form.chaptersTitle", "Chapters")}
              listTitle={t("figures.form.chaptersAdded", "Chapters added")}
              items={sections}
              onChange={setSections}
              onEdit={edit}
              addLabel={editingIndex !== null ? t("common.update", "Update") : t("common.add", "Add")}
              emptyLabel={t("figures.form.chaptersEmpty", "No chapters yet")}
              onAdd={commit}
              validate={validate}
              renderForm={() => (
                <ChapterForm
                  title={title}
                  onTitleChange={setTitle}
                  overview={overview}
                  onOverviewChange={setOverview}
                  showCancel={editingIndex !== null}
                  onCancel={reset}
                />
              )}
              renderSummary={(section) => (
                <div className="flex flex-col gap-1">
                  <p className="font-medium">{section.title}</p>
                  <p className="text-xs text-gray-400">
                    {(section.entries ?? []).length}{" "}
                    {t("figures.form.entriesCount", "entries")}
                  </p>
                </div>
              )}
            />

            {/* Step 2 — entries inside each chapter */}
            <StepHint
              step={2}
              title={t("figures.form.stepEntriesTitle", "Fill each chapter with entries")}
              hint={t(
                "figures.form.stepEntriesHint",
                "An entry is a sub-heading with its own paragraph and optional photo.",
              )}
            />

            {sections.length === 0 ? (
              <p className="text-sm text-gray-400">
                {t(
                  "figures.form.chaptersEmptyHint",
                  "Add a chapter above first — entries live inside a chapter.",
                )}
              </p>
            ) : (
              sections.map((section, sectionIndex) => (
                <div
                  key={section.id ?? sectionIndex}
                  className="flex flex-col gap-4 bg-gray-txt-100 rounded-md p-4 md:p-6 w-full"
                >
                  <div className="flex items-center gap-3 text-base font-medium">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full bg-yellow-600 shrink-0"
                    />
                    <h3 className="text-white">
                      <span className="font-normal text-gray-400">
                        {t("figures.form.chapterLabel", "Chapter")} {sectionIndex + 1} ·{" "}
                      </span>
                      {section.title}
                    </h3>
                  </div>

                  <SectionEntries
                    section={section}
                    onChange={(nextEntries) =>
                      setSections((current) =>
                        current.map((item, index) =>
                          index === sectionIndex ? { ...item, entries: nextEntries } : item,
                        ),
                      )
                    }
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default BiographyStage;

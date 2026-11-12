"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddFolktaleDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import {
  charactersStageState,
  detailsStageState,
  glossaryStageState,
  illustrationsStageState,
  mediaStageState,
  stageStateLabelKey,
  STAGE_STATE_LABELS,
  storyStageState,
  type StageState,
} from "./stage-status";
import {
  folktaleStageHref,
  toFolktaleStage,
  type FolktaleStage,
} from "./stage-nav";

const statusStyles: Record<StageState, string> = {
  complete: "text-base-green",
  inProgress: "text-yellow-500",
  notStarted: "text-red-400",
};

export default function StagesTable({ stage }: { stage: FolktaleStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { core, illustrations, characters, glossary } = useAddFolktaleDraft();

  if (toFolktaleStage(stage) !== "overview") return null;

  const rows: {
    label: string;
    hint: string;
    state: StageState;
    value: Exclude<FolktaleStage, "overview" | "preview">;
  }[] = [
    {
      label: t("folktales.stages.details", "Story identity"),
      hint: t(
        "folktales.stages.detailsRowHint",
        "Title, type, summary and where the story comes from",
      ),
      state: detailsStageState(core),
      value: "details",
    },
    {
      label: t("folktales.stages.illustrations", "Illustrations"),
      hint: t(
        "folktales.stages.illustrationsRowHint",
        "Artwork you will place inside the story",
      ),
      state: illustrationsStageState(illustrations),
      value: "illustrations",
    },
    {
      label: t("folktales.stages.story", "The story"),
      hint: t(
        "folktales.stages.storyRowHint",
        "Full body text, illustration placement and moral",
      ),
      state: storyStageState(core, illustrations),
      value: "story",
    },
    {
      label: t("folktales.stages.media", "Media & credits"),
      hint: t(
        "folktales.stages.mediaRowHint",
        "Cover, tags, audio, storyteller and narrator",
      ),
      state: mediaStageState(core),
      value: "media",
    },
    {
      label: t("folktales.stages.characters", "Characters"),
      hint: t(
        "folktales.stages.charactersRowHint",
        "The cast, their roles and portraits",
      ),
      state: charactersStageState(characters),
      value: "characters",
    },
    {
      label: t("folktales.stages.glossary", "Glossary"),
      hint: t(
        "folktales.stages.glossaryRowHint",
        "Local words explained for readers",
      ),
      state: glossaryStageState(glossary),
      value: "glossary",
    },
  ];

  const statusLabel = (state: StageState) =>
    t(stageStateLabelKey(state), STAGE_STATE_LABELS[state]);

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h2 className="text-white font-medium text-lg">
            {t("folktales.stages.overview", "Review folktale information")}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {t(
              "folktales.stages.overviewHint",
              "Work through each section, then preview the whole folktale before creating it. New folktales always start as drafts.",
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
          <ClearDraftButton className="secondary-btn px-10" />
          <button
            type="button"
            onClick={() => router.push(folktaleStageHref("preview"))}
            className="primary-btn px-10"
          >
            {t("folktales.stages.preview", "Preview")}
          </button>
        </div>
      </div>

      <div className="flex flex-col p-3 bg-gray-txt-100 rounded-md w-full max-w-full min-w-0 mt-8">
        <div className="overflow-x-auto custom-scrollbar max-w-full">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-white/10 text-sm sm:text-base font-medium">
              <tr>
                <th scope="col" className="p-4 md:p-5 text-left font-medium text-white">
                  {t("folktales.stages.section", "Section")}
                </th>
                <th scope="col" className="p-4 md:p-5 text-left font-medium text-white">
                  {t("common.status", "Status")}
                </th>
                <th
                  scope="col"
                  className="p-4 md:p-5 text-center font-medium text-white"
                >
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {rows.map((item) => (
                <tr
                  key={item.value}
                  onClick={() => router.push(folktaleStageHref(item.value))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(folktaleStageHref(item.value));
                    }
                  }}
                  tabIndex={0}
                  className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer focus-visible:outline-2"
                >
                  <td className="p-4 md:p-6 text-sm text-white font-medium">
                    <div className="flex flex-col gap-1">
                      <span>{item.label}</span>
                      <span className="text-xs text-gray-400 font-normal">
                        {item.hint}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`p-4 md:p-6 text-sm font-medium ${statusStyles[item.state]}`}
                  >
                    <div className="flex flex-col gap-1">
                      <span>{statusLabel(item.state)}</span>
                    </div>
                  </td>
                  <td className="p-4 md:p-6 underline text-center cursor-pointer hover:text-gray-txt-50 hover:font-medium transition-all text-sm text-gray-300">
                    {t("common.edit", "Edit")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

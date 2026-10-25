"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddCustomDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import {
  basicStageState,
  mediaStageState,
  sectionsStageState,
  stageStateLabelKey,
  STAGE_STATE_LABELS,
  type StageState,
} from "./stage-status";
import {
  customStageHref,
  toCustomStage,
  type CustomStage,
} from "./stage-nav";

const statusStyles: Record<StageState, string> = {
  complete: "text-base-green",
  inProgress: "text-yellow-500",
  notStarted: "text-red-400",
};

export default function StagesTable({ stage }: { stage: CustomStage }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { core, sections } = useAddCustomDraft();

  if (toCustomStage(stage) !== "overview") return null;

  const rows: {
    label: string;
    state: StageState;
    value: Exclude<CustomStage, "overview" | "preview">;
  }[] = [
    {
      label: t("customs.stages.basicDetails", "Basic Details"),
      state: basicStageState(core),
      value: "basicDetails",
    },
    {
      label: t("customs.stages.media", "Media & Metadata"),
      state: mediaStageState(core),
      value: "media",
    },
    {
      label: t("customs.stages.sections", "Sections & Entries"),
      state: sectionsStageState(sections),
      value: "sections",
    },
  ];

  const statusLabel = (state: StageState) =>
    t(stageStateLabelKey(state), STAGE_STATE_LABELS[state]);

  return (
    <div className="dark-box w-full">
      <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <h2 className="text-white font-medium text-lg">
          {t("customs.stages.overview", "Review Custom Information")}
        </h2>

        <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
          <ClearDraftButton className="secondary-btn px-10" />
          <button
            type="button"
            onClick={() => router.push(customStageHref("preview"))}
            className="primary-btn px-10"
          >
            {t("customs.stages.preview", "Preview")}
          </button>
        </div>
      </div>

      <div className="flex flex-col p-3 bg-gray-txt-100 rounded-md w-full max-w-full min-w-0 mt-8">
        <div className="overflow-x-auto custom-scrollbar max-w-full">
          <table className="w-full min-w-[560px]">
            <thead className="border-b border-white/10 text-sm sm:text-base font-medium">
              <tr>
                <th
                  scope="col"
                  className="p-4 md:p-5 text-left font-medium text-white rounded-l-md"
                >
                  {t("common.items", "Items")}
                </th>
                <th
                  scope="col"
                  className="p-4 md:p-5 text-left font-medium text-white"
                >
                  {t("common.status", "Status")}
                </th>
                <th
                  scope="col"
                  className="p-4 md:p-5 text-center font-medium text-white rounded-r-md"
                >
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {rows.map((item) => (
                <tr
                  key={item.value}
                  onClick={() => router.push(customStageHref(item.value))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(customStageHref(item.value));
                    }
                  }}
                  tabIndex={0}
                  className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer focus-visible:outline-2"
                >
                  <td className="p-4 md:p-6 text-sm text-white font-medium">
                    {item.label}
                  </td>
                  <td
                    className={`p-4 md:p-6 text-sm font-medium ${statusStyles[item.state]}`}
                  >
                    {statusLabel(item.state)}
                  </td>
                  <td className="p-4 md:p-6 underline text-center cursor-pointer hover:text-gray-txt-50 hover:font-medium transition-all text-sm text-gray-300">
                    {t("common.edit", "Edit Details")}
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

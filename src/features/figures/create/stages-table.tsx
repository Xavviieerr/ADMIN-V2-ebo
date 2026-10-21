"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { LocaleWrapper } from "@/features/shared";
import { useAddFigureDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import { toStageStep, stageHref, type FigureStageStep } from "./stage-nav";
import {
  basicStageState,
  biographyStageState,
  familyStageState,
  timelineStageState,
  stageStateLabelKey,
  STAGE_STATE_LABELS,
  type StageState,
} from "./stage-status";

const statusStyles: Record<StageState, string> = {
  complete: "text-base-green",
  inProgress: "text-yellow-500",
  notStarted: "text-red-400",
};

const StagesTable = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic, sections, family, timeline, links } = useAddFigureDraft();

  const rows: { label: string; state: StageState; value: FigureStageStep }[] = [
    {
      label: t("figures.stages.basicInfo", "Basic Info"),
      state: basicStageState(basic),
      value: "basicInfo",
    },
    {
      label: t("figures.stages.biography", "Biography"),
      state: biographyStageState(sections),
      value: "biography",
    },
    {
      label: t("figures.stages.family", "Family"),
      state: familyStageState(family),
      value: "family",
    },
    {
      label: t("figures.stages.timelineLinks", "Timeline & Links"),
      state: timelineStageState(timeline, links),
      value: "timelineLinks",
    },
  ];

  const statusLabel = (state: StageState) =>
    t(stageStateLabelKey(state), STAGE_STATE_LABELS[state]);

  return (
    <>
      {toStageStep(stage) === "overview" && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
            <h2 className="text-white font-medium text-lg">
              <LocaleWrapper item="figures.stages.overview" fallback="Review Figure Information" />
            </h2>

            <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
              <ClearDraftButton className="secondary-btn px-10" />
              <button
                type="button"
                onClick={() => router.push(stageHref("preview"))}
                className="primary-btn px-10"
              >
                {t("figures.stages.preview", "Preview")}
              </button>
            </div>
          </div>

          <div className="flex flex-col p-3 bg-gray-txt-100 rounded-md w-full max-w-full min-w-0 mt-8">
            <div className="overflow-x-auto custom-scrollbar max-w-full">
              <table className="w-full min-w-[560px]">
                <thead className="border-b border-white/10 text-sm sm:text-base font-medium">
                  <tr>
                    <th scope="col" className="p-4 md:p-5 text-left font-medium text-white rounded-l-md">
                      <LocaleWrapper item="common.items" fallback="Items" />
                    </th>
                    <th scope="col" className="p-4 md:p-5 text-left font-medium text-white">
                      <LocaleWrapper item="common.status" fallback="Status" />
                    </th>
                    <th scope="col" className="p-4 md:p-5 text-center font-medium text-white rounded-r-md">
                      <LocaleWrapper item="common.actions" fallback="Actions" />
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {rows.map((item) => (
                    <tr
                      key={item.value}
                      onClick={() => router.push(stageHref(item.value))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(stageHref(item.value));
                        }
                      }}
                      tabIndex={0}
                      className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer capitalize focus-visible:outline-2"
                    >
                      <td className="p-4 md:p-6 text-sm text-white font-medium">{item.label}</td>
                      <td className={`p-4 md:p-6 text-sm font-medium ${statusStyles[item.state]}`}>
                        {statusLabel(item.state)}
                      </td>
                      <td className="p-4 md:p-6 underline text-center cursor-pointer hover:text-gray-txt-50 hover:font-medium transition-all text-sm text-gray-300">
                        {t("figures.stages.editDetails", "Edit Details")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StagesTable;

"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { LocaleWrapper } from "@/features/shared";
import { useAddPlaceDraft } from "./context";
import ClearDraftButton from "./clear-draft-button";
import {
  basicStageState,
  businessStageState,
  locationStageState,
  type StageState,
} from "./stage-status";
import { placeStageHref } from "../model/routes";

const STAGE_ORDER = ["basicInfo", "location", "business", "preview"] as const;

const statusStyles: Record<StageState, string> = {
  complete: "text-base-green",
  inProgress: "text-yellow-500",
  notStarted: "text-red-400",
};

const StagesTable = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic, location, profile } = useAddPlaceDraft();

  const states = {
    basicInfo: basicStageState(basic),
    location: locationStageState(location),
    business: businessStageState(profile, basic.type),
  };

  const showBusiness = basic.type === "business";

  const rows: { label: string; state: StageState; value: string }[] = [
    {
      label: t("places.form.basicInfoTitle", "Basic Info"),
      state: states.basicInfo,
      value: "basicInfo",
    },
    {
      label: t("places.stages.location", "Location"),
      state: states.location,
      value: "location",
    },
    ...(showBusiness
      ? [
          {
            label: t("places.form.profileTitle", "Business Profile (optional)"),
            state: states.business,
            value: "business",
          },
        ]
      : []),
  ];

  const statusLabel = (state: StageState) =>
    state === "complete"
      ? t("places.stages.complete", "Completed")
      : state === "inProgress"
        ? t("places.stages.inProgress", "In Progress")
        : t("places.stages.notStarted", "Not Started");

  return (
    <>
      {!STAGE_ORDER.includes(stage as (typeof STAGE_ORDER)[number]) && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
            <h2 className="text-white font-medium text-lg">
              <LocaleWrapper item="places.stages.overview" fallback="Review Place Information" />
            </h2>

            <div className="flex items-center gap-3 max-md:w-full max-md:flex-col">
              <ClearDraftButton className="secondary-btn px-10" />
              <button
                type="button"
                onClick={() => router.push(placeStageHref("preview"))}
                className="primary-btn px-10"
              >
                {t("places.stages.preview", "Preview")}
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
                      onClick={() => router.push(`?stage=${item.value}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`?stage=${item.value}`);
                        }
                      }}
                      tabIndex={0}
                      className="hover:bg-[#2a2a2a]/50 transition-colors cursor-pointer capitalize focus-visible:outline-2"
                    >
                      <td className="p-4 md:p-6 text-sm text-white font-medium">
                        {item.label}
                      </td>
                      <td className={`p-4 md:p-6 text-sm font-medium ${statusStyles[item.state]}`}>
                        {statusLabel(item.state)}
                      </td>
                      <td className="p-4 md:p-6 underline text-center cursor-pointer hover:text-gray-txt-50 hover:font-medium transition-all text-sm text-gray-300">
                        {t("places.stages.editDetails", "Edit Details")}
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

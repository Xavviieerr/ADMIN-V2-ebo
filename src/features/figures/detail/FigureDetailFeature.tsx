import React from "react";
import { GoBackButton, LocaleWrapper, StatusCard } from "../../shared";
import type { FigureDetail } from "../model/types";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchSingleFigure } from "../api/figures";
import { getFigureErrorMessage, FigureApiError } from "../api/errors";
import { notFound } from "next/navigation";
import FigureActions from "./FigureActions";
import FigureDetailTabs, { type FigureDetailTab } from "./DetailTabs";
import FigureEnumLabel from "./enum-label";
import FigureOverviewTab from "./FigureOverviewTab";
import FigureBiographyTab from "./FigureBiographyTab";
import FigureFamilyTab from "./FigureFamilyTab";
import FigureLinksTab from "./FigureLinksTab";
import { FIGURES_LIST_PATH } from "../model/routes";

export type { FigureDetailTab };

const VALID_TABS: FigureDetailTab[] = ["overview", "biography", "family", "links"];

const FigureDetailFeature = async ({ id, tab }: { id: string; tab?: string }) => {
  if (!id || typeof id !== "string") notFound();

  const activeTab: FigureDetailTab = VALID_TABS.includes(tab as FigureDetailTab)
    ? (tab as FigureDetailTab)
    : "overview";

  const token = await getServerAccessToken();

  let data: FigureDetail | null = null;
  try {
    data = await fetchSingleFigure(token, id);
  } catch (error) {
    if (error instanceof FigureApiError && error.isNotFound) notFound();
    if (error instanceof Error && error.message.startsWith("Missing access token")) throw error;
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton fallbackHref={FIGURES_LIST_PATH} />
        <div
          role="alert"
          className="dark-box px-4 w-full py-10 flex flex-col items-center gap-3 text-center"
        >
          <p className="font-medium">
            <LocaleWrapper item="figures.detail.loadFailed" fallback="Failed to load figure" />
          </p>
          <p className="text-sm text-gray-300">
            {getFigureErrorMessage(error, "An unexpected error occurred")}
          </p>
        </div>
      </div>
    );
  }

  if (!data) notFound();

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton fallbackHref={FIGURES_LIST_PATH} />

      <div className="dark-box px-4 w-full space-y-6 pb-20">
        <div className="flex max-md:flex-col md:items-center justify-between gap-4">
          <div className="flex flex-col">
            <p className="font-medium">
              <LocaleWrapper item="figures.occupation" fallback="Occupation" />
              {data.occupation ? ": " : ""}
              <FigureEnumLabel kind="occupation" value={data.occupation} />
            </p>
            <h3 className="text-2xl font-medium capitalize">{data.fullName}</h3>
            <div className="mt-2 flex items-center gap-2">
              <StatusCard status={data.status} />
            </div>
          </div>

          <FigureActions status={data.status} figureId={data.id} />
        </div>

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-3">
            <p className="text-red-400">
              <LocaleWrapper item="figures.rejectionHeading" fallback="Reason For Rejection" />
            </p>
            <p className="font-normal">{data.rejectionReason}</p>
          </div>
        )}

        <FigureDetailTabs active={activeTab} figureId={data.id} />

        {activeTab === "overview" && <FigureOverviewTab data={data} />}
        {activeTab === "biography" && <FigureBiographyTab data={data} />}
        {activeTab === "family" && <FigureFamilyTab data={data} />}
        {activeTab === "links" && <FigureLinksTab data={data} />}
      </div>
    </div>
  );
};

export default FigureDetailFeature;

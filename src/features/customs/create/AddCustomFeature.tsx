"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { GoBackButton } from "@/features/shared";
import AddCustomProvider from "./context";
import StagesTable from "./stages-table";
import BasicDetailsStage from "./basic-details-stage";
import MediaStage from "./media-stage";
import SectionsStage from "./sections-stage";
import PreviewCustom from "./preview-custom";
import {
  previousCustomStageHref,
  toCustomStage,
} from "./stage-nav";

const AddCustomFeature: React.FC<{ stage?: string }> = ({ stage }) => {
  const router = useRouter();
  const current = toCustomStage(stage);

  return (
    <AddCustomProvider>
      <div className="min-h-screen w-full max-w-full min-w-0 overflow-x-clip p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton
          onClick={() => router.push(previousCustomStageHref(current))}
        />

        <StagesTable stage={current} />
        <BasicDetailsStage stage={current} />
        <MediaStage stage={current} />
        <SectionsStage stage={current} />
        <PreviewCustom stage={current} />
      </div>
    </AddCustomProvider>
  );
};

export default AddCustomFeature;

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { FigureInfoStage, GoBackButton } from "@/features/shared";
import AddFigureProvider from "./context";
import BasicInfoStage from "./basic-info-stage";
import BiographyStage from "./biography-stage";
import FamilyStage from "./family-stage";
import TimelineLinksStage from "./timeline-links-stage";
import PreviewFigure from "./preview-figure";
import StagesTable from "./stages-table";
import { previousStageHref } from "./stage-nav";

// Five-stage create wizard, laid out like the places flow: Back + the stages
// table + the active stage. Stage navigation lives in that table (and in each
// stage's Done button), so the old breadcrumb / step-pill strip is gone.
const AddFigureFeature = ({ stage }: { stage: FigureInfoStage }) => {
  const router = useRouter();

  return (
    <AddFigureProvider>
      <div className="min-h-screen w-full max-w-full min-w-0 overflow-x-clip p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        {/* Back walks the wizard backwards instead of jumping to the list. */}
        <GoBackButton onClick={() => router.push(previousStageHref(stage))} />

        <StagesTable stage={stage} />

        <BasicInfoStage stage={stage} />

        <BiographyStage stage={stage} />

        <FamilyStage stage={stage} />

        <TimelineLinksStage stage={stage} />

        <PreviewFigure stage={stage} />
      </div>
    </AddFigureProvider>
  );
};

export default AddFigureFeature;

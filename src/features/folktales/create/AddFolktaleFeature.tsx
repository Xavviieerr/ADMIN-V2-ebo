"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { GoBackButton } from "@/features/shared";
import AddFolktaleProvider from "./context";
import StagesTable from "./stages-table";
import DetailsStage from "./details-stage";
import StoryStage from "./story-stage";
import MediaStage from "./media-stage";
import IllustrationsStage from "./illustrations-stage";
import CharactersStage from "./characters-stage";
import GlossaryStage from "./glossary-stage";
import PreviewFolktale from "./preview-folktale";
import { previousFolktaleStageHref, toFolktaleStage } from "./stage-nav";

const AddFolktaleFeature: React.FC<{ stage?: string }> = ({ stage }) => {
  const router = useRouter();
  const current = toFolktaleStage(stage);

  return (
    <AddFolktaleProvider>
      <div className="min-h-screen w-full max-w-full min-w-0 overflow-x-clip p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton
          onClick={() => router.push(previousFolktaleStageHref(current))}
        />

        <StagesTable stage={current} />
        <DetailsStage stage={current} />
        <StoryStage stage={current} />
        <MediaStage stage={current} />
        <IllustrationsStage stage={current} />
        <CharactersStage stage={current} />
        <GlossaryStage stage={current} />
        <PreviewFolktale stage={current} />
      </div>
    </AddFolktaleProvider>
  );
};

export default AddFolktaleFeature;

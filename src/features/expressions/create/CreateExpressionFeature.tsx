"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { GoBackButton } from "@/features/shared";
import type { ExpressionRegionOption } from "../model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";
import CreateExpressionProvider from "./context";
import StagesTable from "./StagesTable";
import DetailsStage from "./stages/DetailsStage";
import ThemesStage from "./stages/ThemesStage";
import TranslationsStage from "./stages/TranslationsStage";
import WordsStage from "./stages/WordsStage";
import ExamplesStage from "./stages/ExamplesStage";
import PreviewStage from "./stages/PreviewStage";
import {
  previousExpressionStageHref,
  toExpressionStage,
} from "./stage-nav";

const CreateExpressionFeature = ({
  stage,
  themes,
  themesLoadError = null,
  regions,
  regionsLoadError = null,
}: {
  stage?: string;
  themes: ExpressionTheme[];
  themesLoadError?: string | null;
  regions: ExpressionRegionOption[];
  regionsLoadError?: string | null;
}) => {
  const router = useRouter();
  const current = toExpressionStage(stage);

  return (
    <CreateExpressionProvider
      themes={themes}
      themesLoadError={themesLoadError}
      regions={regions}
      regionsLoadError={regionsLoadError}
    >
      <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 pb-20 font-plus-sans text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
        <GoBackButton
          onClick={() => router.push(previousExpressionStageHref(current))}
        />

        {current === "overview" ? (
          <StagesTable />
        ) : (
          <div className="flex flex-col gap-4">
            <DetailsStage stage={current} />
            <ThemesStage stage={current} />
            <TranslationsStage stage={current} />
            <WordsStage stage={current} />
            <ExamplesStage stage={current} />
            <PreviewStage stage={current} />
          </div>
        )}
      </div>
    </CreateExpressionProvider>
  );
};

export default CreateExpressionFeature;

import { AddFigureFeature } from "@/features/figures";
import { FigureInfoStage } from "@/features/shared";
import React from "react";

const AddFigurePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ stage: string }>;
}) => {
  const { stage = "" } = await searchParams;
  return <AddFigureFeature stage={stage as FigureInfoStage} />;
};

export default AddFigurePage;

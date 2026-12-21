"use client";

import React from "react";
import BasicFields from "../components/BasicFields";
import { useAddCustomDraft } from "./context";
import type { CustomStage } from "./stage-nav";

export default function BasicDetailsStage({ stage }: { stage: CustomStage }) {
  const { core, errors, patchCore } = useAddCustomDraft();

  if (stage !== "basicDetails") return null;

  return <BasicFields core={core} errors={errors.core} patch={patchCore} hideHeader />;
}

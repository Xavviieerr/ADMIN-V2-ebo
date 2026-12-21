"use client";

import React from "react";
import MediaFields from "../components/MediaFields";
import { useAddCustomDraft } from "./context";
import type { CustomStage } from "./stage-nav";

export default function MediaStage({ stage }: { stage: CustomStage }) {
  const { core, patchCore } = useAddCustomDraft();

  if (stage !== "media") return null;

  return <MediaFields core={core} patch={patchCore} hideHeader />;
}

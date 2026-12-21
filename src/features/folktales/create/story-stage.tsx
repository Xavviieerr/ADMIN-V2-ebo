"use client";

import React from "react";
import FolktaleStoryFields from "../components/FolktaleStoryFields";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function StoryStage({ stage }: { stage: FolktaleStage }) {
  const { core, illustrations, errors, patchCore } = useAddFolktaleDraft();

  if (stage !== "story") return null;

  return (
    <FolktaleStoryFields
      core={core}
      error={errors.body}
      patch={patchCore}
      illustrations={illustrations}
      hideHeader
    />
  );
}

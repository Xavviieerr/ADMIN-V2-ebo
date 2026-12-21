"use client";

import React from "react";
import FolktaleMediaFields from "../components/FolktaleMediaFields";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function MediaStage({ stage }: { stage: FolktaleStage }) {
  const { core, errors, patchCore } = useAddFolktaleDraft();

  if (stage !== "media") return null;

  return (
    <FolktaleMediaFields
      core={core}
      errors={errors.core}
      patch={patchCore}
      hideHeader
    />
  );
}

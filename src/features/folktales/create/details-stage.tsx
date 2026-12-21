"use client";

import React from "react";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import FolktaleBasicFields from "../components/FolktaleBasicFields";
import { useAddFolktaleDraft } from "./context";
import type { FolktaleStage } from "./stage-nav";

export default function DetailsStage({
  stage,
  regions = [],
  regionsLoadError = null,
}: {
  stage: FolktaleStage;
  regions?: ProvinceOption[];
  regionsLoadError?: string | null;
}) {
  const { core, errors, patchCore } = useAddFolktaleDraft();

  if (stage !== "details") return null;

  return (
    <FolktaleBasicFields
      core={core}
      errors={errors.core}
      patch={patchCore}
      regions={regions}
      regionsLoadError={regionsLoadError}
      hideHeader
    />
  );
}

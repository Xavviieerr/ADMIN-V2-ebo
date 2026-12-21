"use client";

import React from "react";
import SectionsEditor from "../components/SectionsEditor";
import { useAddCustomDraft } from "./context";
import type { CustomStage } from "./stage-nav";

export default function SectionsStage({ stage }: { stage: CustomStage }) {
  const {
    sections,
    errors,
    addSection,
    removeSection,
    patchSection,
    addEntry,
    patchEntry,
    removeEntry,
  } = useAddCustomDraft();

  if (stage !== "sections") return null;

  return (
    <SectionsEditor
      sections={sections}
      errors={errors.sections}
      onAddSection={addSection}
      onRemoveSection={removeSection}
      onPatchSection={patchSection}
      onAddEntry={addEntry}
      onPatchEntry={patchEntry}
      onRemoveEntry={removeEntry}
      hideHeader
    />
  );
}

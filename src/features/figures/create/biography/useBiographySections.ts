"use client";

import { useState } from "react";
import { useAddFigureDraft } from "../context";
import { newFigureDraftId } from "../../model/draft";
import { validateBiographySection } from "../../model/validation";

/**
 * Chapter (section) composer state for the biography stage.
 *
 * Owns the add/edit form fields and the draft mutations, so the stage
 * component only has to render. Entries are managed separately by
 * `useBiographyEntries` — each chapter owns its own entry workspace.
 */
export function useBiographySections() {
  const { sections, setSections } = useAddFigureDraft();

  const [title, setTitle] = useState("");
  const [overview, setOverview] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const reset = () => {
    setTitle("");
    setOverview("");
    setEditingIndex(null);
  };

  const commit = () => {
    const trimmedTitle = title.trim();
    const trimmedOverview = overview.trim();

    if (editingIndex !== null) {
      setSections((current) =>
        current.map((section, index) =>
          index === editingIndex
            ? { ...section, title: trimmedTitle, overview: trimmedOverview }
            : section,
        ),
      );
    } else {
      setSections((current) => [
        ...current,
        {
          id: newFigureDraftId(),
          title: trimmedTitle,
          overview: trimmedOverview,
          order: current.length + 1,
          entries: [],
        },
      ]);
    }
    reset();
  };

  const edit = (index: number) => {
    const section = sections[index];
    if (!section) return;
    setTitle(section.title ?? "");
    setOverview(section.overview ?? "");
    setEditingIndex(index);
  };

  const validate = () => validateBiographySection(title);

  return {
    sections,
    setSections,
    title,
    setTitle,
    overview,
    setOverview,
    editingIndex,
    reset,
    commit,
    edit,
    validate,
  };
}

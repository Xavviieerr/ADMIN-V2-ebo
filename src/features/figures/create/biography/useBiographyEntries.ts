"use client";

import { useState } from "react";
import { newFigureDraftId } from "../../model/draft";
import { validateBiographyEntry } from "../../model/validation";
import type { BiographyEntry } from "../../model/types";

/**
 * Entry composer state for ONE biography chapter.
 *
 * Kept per-chapter (rather than shared across chapters) so typing in one
 * chapter can never mirror into another. The chapter itself stays the source
 * of truth for the `entries` array via `onChange`.
 */
export function useBiographyEntries(
  entries: BiographyEntry[],
  onChange: (next: BiographyEntry[]) => void,
) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [photo, setPhoto] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const reset = () => {
    setTitle("");
    setContent("");
    setPhoto("");
    setEditingIndex(null);
  };

  const commit = () => {
    const entry: BiographyEntry = {
      id:
        editingIndex !== null
          ? entries[editingIndex]?.id ?? newFigureDraftId()
          : newFigureDraftId(),
      title: title.trim(),
      content: content.trim(),
      order:
        editingIndex !== null
          ? entries[editingIndex]?.order ?? editingIndex + 1
          : entries.length + 1,
      ...(photo ? { photos: [photo] } : {}),
    };

    if (editingIndex !== null) {
      onChange(entries.map((item, index) => (index === editingIndex ? entry : item)));
    } else {
      onChange([...entries, entry]);
    }
    reset();
  };

  const edit = (index: number) => {
    const entry = entries[index];
    if (!entry) return;
    setTitle(entry.title ?? "");
    setContent(entry.content ?? "");
    setPhoto((entry.photos ?? [])[0] ?? "");
    setEditingIndex(index);
  };

  const validate = () => validateBiographyEntry(title, content);

  return {
    entries,
    title,
    setTitle,
    content,
    setContent,
    photo,
    setPhoto,
    editingIndex,
    reset,
    commit,
    edit,
    validate,
  };
}

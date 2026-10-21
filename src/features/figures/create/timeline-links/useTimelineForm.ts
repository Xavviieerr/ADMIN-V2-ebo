"use client";

import { useState } from "react";
import { useAddFigureDraft } from "../context";
import { newFigureDraftId } from "../../model/draft";
import { validateTimelineEvent } from "../../model/validation";
import type { TimelineEvent } from "../../model/types";

/** Composer state + draft mutations for the timeline editor. */
export function useTimelineForm() {
  const { timeline, setTimeline } = useAddFigureDraft();

  const [year, setYear] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const reset = () => {
    setYear("");
    setEventTitle("");
    setDescription("");
    setEditingIndex(null);
  };

  const add = () => {
    const existing = editingIndex !== null ? timeline[editingIndex] : undefined;
    const event: TimelineEvent = {
      id: existing?.id ?? newFigureDraftId(),
      year: year.trim(),
      title: eventTitle.trim(),
      description: description.trim(),
      order: existing?.order ?? timeline.length + 1,
    };

    if (editingIndex !== null) {
      setTimeline((current) =>
        current.map((item, index) => (index === editingIndex ? event : item)),
      );
    } else {
      setTimeline((current) => [...current, event]);
    }
    reset();
  };

  const edit = (index: number) => {
    const event = timeline[index];
    if (!event) return;
    setYear(event.year);
    setEventTitle(event.title);
    setDescription(event.description);
    setEditingIndex(index);
  };

  const validate = () => validateTimelineEvent(year);

  return {
    timeline,
    setTimeline,
    year,
    setYear,
    eventTitle,
    setEventTitle,
    description,
    setDescription,
    editingIndex,
    reset,
    add,
    edit,
    validate,
  };
}

export type TimelineFormController = ReturnType<typeof useTimelineForm>;

import type {
  CustomCoreDraft,
  CustomSectionDraft,
} from "../model/payload";
import {
  validateCustomCore,
  validateEntry,
  validateSectionTitle,
  validateVideoUrls,
} from "../model/validation";

export type StageState = "notStarted" | "inProgress" | "complete";

export const STAGE_STATE_LABELS: Record<StageState, string> = {
  complete: "Completed",
  inProgress: "In Progress",
  notStarted: "Not Started",
};

export function stageStateLabelKey(state: StageState): string {
  if (state === "complete") return "customs.stages.complete";
  if (state === "inProgress") return "customs.stages.inProgress";
  return "customs.stages.notStarted";
}

export function basicStageState(core: CustomCoreDraft): StageState {
  const errors = validateCustomCore(core);
  if (Object.keys(errors).length === 0) return "complete";

  const hasAny =
    core.title.trim() !== "" ||
    core.localTitle.trim() !== "" ||
    core.category !== "" ||
    core.subCategory !== "" ||
    core.shortDescription.trim() !== "" ||
    core.introDescription.trim() !== "" ||
    core.region.trim() !== "" ||
    core.season.trim() !== "" ||
    core.period.trim() !== "" ||
    core.historicalOrigin.trim() !== "" ||
    core.isStillPracticed !== "" ||
    core.modernAdaptation !== "";

  return hasAny ? "inProgress" : "notStarted";
}

export function mediaStageState(core: CustomCoreDraft): StageState {
  if (validateVideoUrls(core.videoUrls)) return "inProgress";

  const hasAny =
    core.coverImage.trim() !== "" ||
    core.images.length > 0 ||
    core.videoUrls.length > 0 ||
    core.tags.length > 0;

  return hasAny ? "complete" : "notStarted";
}

export function sectionsStageState(sections: CustomSectionDraft[]): StageState {
  if (sections.length === 0) return "notStarted";

  const hasAny = sections.some(
    (section) =>
      section.title.trim() !== "" ||
      section.overview.trim() !== "" ||
      section.entries.some(
        (entry) =>
          entry.title.trim() !== "" ||
          entry.content.trim() !== "" ||
          entry.photos.length > 0,
      ),
  );
  if (!hasAny) return "notStarted";

  let validSections = 0;
  let valid = true;

  sections.forEach((section) => {
    if (validateSectionTitle(section.title)) {
      valid = false;
    } else {
      validSections += 1;
    }

    section.entries.forEach((entry) => {
      if (!entry.title.trim() && !entry.content.trim()) return;
      if (validateEntry(entry.title, entry.content)) valid = false;
    });
  });

  return valid && validSections > 0 ? "complete" : "inProgress";
}

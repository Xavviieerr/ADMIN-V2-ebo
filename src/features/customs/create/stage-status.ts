import type {
  CustomCoreDraft,
  CustomSectionDraft,
} from "../model/payload";
import {
  validateCustomCore,
  validateEntry,
  validateSectionTitle,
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
  const hasAny =
    core.coverImage.trim() !== "" ||
    core.images.length > 0 ||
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

export type CustomIssueStage = "basicDetails" | "media" | "sections";

export type CustomIssue = {
  stage: CustomIssueStage;
  field: string;
  messageKey: string;
};

export function collectCustomIssues(
  core: CustomCoreDraft,
  sections: CustomSectionDraft[],
): CustomIssue[] {
  const issues: CustomIssue[] = [];

  Object.entries(validateCustomCore(core)).forEach(([field, key]) => {
    if (key) issues.push({ stage: "basicDetails", field, messageKey: key });
  });

  if (sections.length === 0) {
    issues.push({
      stage: "sections",
      field: "sections",
      messageKey: "customs.validation.sectionRequired",
    });
  }

  sections.forEach((section) => {
    const titleKey = validateSectionTitle(section.title);
    if (titleKey) {
      issues.push({
        stage: "sections",
        field: `${section.key}.title`,
        messageKey: titleKey,
      });
    }
    section.entries.forEach((entry) => {
      if (!entry.title.trim() && !entry.content.trim()) return;
      const entryKey = validateEntry(entry.title, entry.content);
      if (entryKey) {
        issues.push({
          stage: "sections",
          field: `${section.key}.entries.${entry.key}`,
          messageKey: entryKey,
        });
      }
    });
  });

  return issues;
}

export function customIssuesByStage(
  issues: CustomIssue[],
): Record<CustomIssueStage, number> {
  const counts: Record<CustomIssueStage, number> = {
    basicDetails: 0,
    media: 0,
    sections: 0,
  };
  issues.forEach((issue) => {
    counts[issue.stage] += 1;
  });
  return counts;
}

export function previewStageState(
  core: CustomCoreDraft,
  sections: CustomSectionDraft[],
): StageState {
  if (collectCustomIssues(core, sections).length === 0) return "complete";
  const hasAny =
    basicStageState(core) !== "notStarted" ||
    mediaStageState(core) !== "notStarted" ||
    sectionsStageState(sections) !== "notStarted";
  return hasAny ? "inProgress" : "notStarted";
}

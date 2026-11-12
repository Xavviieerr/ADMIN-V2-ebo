import type {
  CharacterDraft,
  FolktaleCoreDraft,
  GlossaryDraft,
  IllustrationDraft,
} from "../model/payload";
import {
  findAnchorIssues,
  hasAnchorIssues,
  validateCharacter,
  validateFolktaleIdentity,
  validateFolktaleMedia,
  validateGlossaryTerm,
  validateIllustration,
  validateStoryBody,
} from "../model/validation";
import type { FolktaleStage } from "./stage-nav";

export type StageState = "notStarted" | "inProgress" | "complete";

export const STAGE_STATE_LABELS: Record<StageState, string> = {
  complete: "Completed",
  inProgress: "In Progress",
  notStarted: "Not Started",
};

export function stageStateLabelKey(state: StageState): string {
  if (state === "complete") return "folktales.stages.complete";
  if (state === "inProgress") return "folktales.stages.inProgress";
  return "folktales.stages.notStarted";
}

export function detailsStageState(core: FolktaleCoreDraft): StageState {
  const errors = validateFolktaleIdentity(core);
  if (Object.keys(errors).length === 0) return "complete";

  const hasAny =
    core.title.trim() !== "" ||
    core.localTitle.trim() !== "" ||
    core.type !== "" ||
    core.summary.trim() !== "" ||
    core.region.trim() !== "" ||
    core.collectedYear.trim() !== "" ||
    core.sourceNote.trim() !== "";

  return hasAny ? "inProgress" : "notStarted";
}

/**
 * The story is only complete when the body passes AND every illustration is
 * placed in it. The backend enforces this both ways on submit, so a green row
 * here must mean the payload will actually be accepted.
 */
export function storyStageState(
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[] = [],
): StageState {
  const bodyError = validateStoryBody(core.body);
  const issues = findAnchorIssues(
    core.body,
    illustrations.map((item) => item.anchorKey),
  );
  if (!bodyError && !hasAnchorIssues(issues)) return "complete";

  const hasAny =
    core.body.trim() !== "" ||
    core.moral.trim() !== "" ||
    illustrations.length > 0;
  return hasAny ? "inProgress" : "notStarted";
}

export function mediaStageState(core: FolktaleCoreDraft): StageState {
  const hasAny =
    core.coverImage.trim() !== "" ||
    core.tags.length > 0 ||
    core.audioUrl.trim() !== "" ||
    core.narratorName.trim() !== "" ||
    core.narratorBio.trim() !== "" ||
    core.narratorImage.trim() !== "" ||
    core.storytellerName.trim() !== "" ||
    core.storytellerBio.trim() !== "";

  if (!hasAny) return "notStarted";
  return Object.keys(validateFolktaleMedia(core)).length > 0
    ? "inProgress"
    : "complete";
}

export function illustrationsStageState(
  illustrations: IllustrationDraft[],
): StageState {
  if (illustrations.length === 0) return "notStarted";
  return illustrations.every((item) => !validateIllustration(item))
    ? "complete"
    : "inProgress";
}

export function charactersStageState(characters: CharacterDraft[]): StageState {
  if (characters.length === 0) return "notStarted";
  const errors = characters
    .filter((item) =>
      [item.name, item.localName, item.role, item.description, item.image].some(
        (value) => value.trim() !== "",
      ),
    )
    .map((item) => validateCharacter(item.name, item.role));

  if (errors.length === 0) return "notStarted";
  return errors.every((error) => !error) ? "complete" : "inProgress";
}

export function glossaryStageState(glossary: GlossaryDraft[]): StageState {
  if (glossary.length === 0) return "notStarted";
  const errors = glossary
    .filter((item) =>
      [item.term, item.pronunciation, item.linkedWordId].some(
        (value) => value.trim() !== "",
      ),
    )
    .map((item) => validateGlossaryTerm(item));

  if (errors.length === 0) return "notStarted";
  return errors.every((error) => !error) ? "complete" : "inProgress";
}

export type IssueStage = Exclude<FolktaleStage, "overview" | "preview">;

export type StageIssue = {
  stage: IssueStage;
  /** Field or draft key, used as a stable React key. */
  field: string;
  /** i18n key describing the problem. */
  messageKey: string;
};

/**
 * Every reason the draft cannot be created, tagged with the stage that owns it.
 * The overview table and the preview screen both read from this so the admin
 * is pointed at the exact section that needs work.
 */
export function collectStageIssues(
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): StageIssue[] {
  const issues: StageIssue[] = [];

  Object.entries(validateFolktaleIdentity(core)).forEach(([field, key]) => {
    if (key) issues.push({ stage: "details", field, messageKey: key });
  });

  const bodyError = validateStoryBody(core.body);
  if (bodyError) {
    issues.push({ stage: "story", field: "body", messageKey: bodyError });
  } else {
    const anchorIssues = findAnchorIssues(
      core.body,
      illustrations.map((item) => item.anchorKey),
    );
    if (anchorIssues.invalid.length > 0) {
      issues.push({
        stage: "story",
        field: "anchorInvalid",
        messageKey: "folktales.validation.anchorInvalid",
      });
    }
    if (anchorIssues.duplicates.length > 0) {
      issues.push({
        stage: "story",
        field: "anchorDuplicate",
        messageKey: "folktales.validation.anchorDuplicate",
      });
    }
    if (anchorIssues.missingInIllustrations.length > 0) {
      issues.push({
        stage: "story",
        field: "anchorMissingInIllustrations",
        messageKey: "folktales.validation.anchorMissingInIllustrations",
      });
    }
    if (anchorIssues.missingInBody.length > 0) {
      issues.push({
        stage: "story",
        field: "anchorMissingInBody",
        messageKey: "folktales.validation.anchorMissingInBody",
      });
    }
  }

  Object.entries(validateFolktaleMedia(core)).forEach(([field, key]) => {
    if (key) issues.push({ stage: "media", field, messageKey: key });
  });

  illustrations.forEach((item) => {
    const key = validateIllustration(item);
    if (key) issues.push({ stage: "illustrations", field: item.key, messageKey: key });
  });

  characters.forEach((item) => {
    const touched = [item.name, item.localName, item.role, item.description, item.image].some(
      (value) => value.trim() !== "",
    );
    if (!touched) return;
    const key = validateCharacter(item.name, item.role);
    if (key) issues.push({ stage: "characters", field: item.key, messageKey: key });
  });

  glossary.forEach((item) => {
    const touched = [item.term, item.pronunciation, item.linkedWordId].some(
      (value) => value.trim() !== "",
    );
    if (!touched) return;
    const key = validateGlossaryTerm(item);
    if (key) issues.push({ stage: "glossary", field: item.key, messageKey: key });
  });

  return issues;
}

export function issuesByStage(issues: StageIssue[]): Record<IssueStage, number> {
  const counts: Record<IssueStage, number> = {
    details: 0,
    illustrations: 0,
    story: 0,
    media: 0,
    characters: 0,
    glossary: 0,
  };
  issues.forEach((issue) => {
    counts[issue.stage] += 1;
  });
  return counts;
}

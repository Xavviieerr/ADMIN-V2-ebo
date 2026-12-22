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
import { isFolktaleDraftEmpty } from "./draft";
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

function hasAnyNonEmpty(values: string[]): boolean {
  return values.some((value) => value.trim() !== "");
}

/**
 * A newly added illustration row has an auto-generated anchor key but no user
 * content yet. It should be ignored everywhere until the admin fills it in.
 */
export function isIllustrationDraftTouched(item: IllustrationDraft): boolean {
  return hasAnyNonEmpty([
    item.imageUrl,
    item.altText,
    item.caption,
    item.illustrator,
  ]);
}

export function isCharacterDraftTouched(item: CharacterDraft): boolean {
  return hasAnyNonEmpty([
    item.name,
    item.localName,
    item.role,
    item.description,
    item.image,
  ]);
}

export function isGlossaryDraftTouched(item: GlossaryDraft): boolean {
  return hasAnyNonEmpty([
    item.term,
    item.pronunciation,
    item.linkedWordId,
  ]);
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
  const usedIllustrations = illustrations.filter(isIllustrationDraftTouched);
  const bodyError = validateStoryBody(core.body);
  const issues = findAnchorIssues(
    core.body,
    usedIllustrations.map((item) => item.anchorKey),
  );
  if (!bodyError && !hasAnchorIssues(issues)) return "complete";

  const hasAny =
    core.body.trim() !== "" ||
    core.moral.trim() !== "" ||
    usedIllustrations.length > 0;
  return hasAny ? "inProgress" : "notStarted";
}

// Media is optional, so a valid empty step is completed and never blocks the
// next stage.
export function mediaStageState(core: FolktaleCoreDraft): StageState {
  return Object.keys(validateFolktaleMedia(core)).length > 0
    ? "inProgress"
    : "complete";
}

export function illustrationsStageState(
  illustrations: IllustrationDraft[],
): StageState {
  return illustrations
    .filter(isIllustrationDraftTouched)
    .every((item) => !validateIllustration(item))
    ? "complete"
    : "inProgress";
}

export function charactersStageState(characters: CharacterDraft[]): StageState {
  const errors = characters
    .filter(isCharacterDraftTouched)
    .map((item) => validateCharacter(item.name, item.role));

  return errors.every((error) => !error) ? "complete" : "inProgress";
}

export function glossaryStageState(glossary: GlossaryDraft[]): StageState {
  const errors = glossary
    .filter(isGlossaryDraftTouched)
    .map((item) => validateGlossaryTerm(item));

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

  const usedIllustrations = illustrations.filter(isIllustrationDraftTouched);
  const bodyError = validateStoryBody(core.body);
  if (bodyError) {
    issues.push({ stage: "story", field: "body", messageKey: bodyError });
  } else {
    const anchorIssues = findAnchorIssues(
      core.body,
      usedIllustrations.map((item) => item.anchorKey),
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
    if (!isIllustrationDraftTouched(item)) return;
    const key = validateIllustration(item);
    if (key) issues.push({ stage: "illustrations", field: item.key, messageKey: key });
  });

  characters.forEach((item) => {
    if (!isCharacterDraftTouched(item)) return;
    const key = validateCharacter(item.name, item.role);
    if (key) issues.push({ stage: "characters", field: item.key, messageKey: key });
  });

  glossary.forEach((item) => {
    if (!isGlossaryDraftTouched(item)) return;
    const key = validateGlossaryTerm(item);
    if (key) issues.push({ stage: "glossary", field: item.key, messageKey: key });
  });

  return issues;
}

export function stageStateFor(
  stage: FolktaleStage,
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): StageState {
  if (stage === "details") return detailsStageState(core);
  if (stage === "illustrations") return illustrationsStageState(illustrations);
  if (stage === "story") return storyStageState(core, illustrations);
  if (stage === "media") return mediaStageState(core);
  if (stage === "characters") return charactersStageState(characters);
  if (stage === "glossary") return glossaryStageState(glossary);
  if (
    collectStageIssues(core, illustrations, characters, glossary).length === 0
  ) {
    return "complete";
  }
  return isFolktaleDraftEmpty({ core, illustrations, characters, glossary })
    ? "notStarted"
    : "inProgress";
}

/** A stage unlocks the next one once it is valid and complete. */
export function isStageReady(
  stage: Exclude<FolktaleStage, "overview">,
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): boolean {
  return (
    stageStateFor(stage, core, illustrations, characters, glossary) ===
    "complete"
  );
}

function hasMediaInput(core: FolktaleCoreDraft): boolean {
  return (
    core.coverImage.trim() !== "" ||
    core.tags.some((tag) => tag.trim() !== "") ||
    core.audioUrl.trim() !== "" ||
    core.audioDurationSeconds.trim() !== "" ||
    core.narratorName.trim() !== "" ||
    core.narratorBio.trim() !== "" ||
    core.narratorImage.trim() !== "" ||
    core.storytellerName.trim() !== "" ||
    core.storytellerBio.trim() !== ""
  );
}

/** Whether a stage contains user input. Blank added rows do not count. */
export function hasStageInput(
  stage: FolktaleStage,
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): boolean {
  if (stage === "details") {
    return (
      core.title.trim() !== "" ||
      core.localTitle.trim() !== "" ||
      core.type !== "" ||
      core.summary.trim() !== "" ||
      core.region.trim() !== "" ||
      core.collectedYear.trim() !== "" ||
      core.sourceNote.trim() !== ""
    );
  }
  if (stage === "illustrations") {
    return illustrations.some(isIllustrationDraftTouched);
  }
  if (stage === "story") {
    return core.body.trim() !== "" || core.moral.trim() !== "";
  }
  if (stage === "media") return hasMediaInput(core);
  if (stage === "characters") {
    return characters.some(isCharacterDraftTouched);
  }
  if (stage === "glossary") return glossary.some(isGlossaryDraftTouched);
  return false;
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

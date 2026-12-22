import type { WizardStepState } from "./types";

export type StagePresentationInput = {
  /** Whether the stage's data currently passes validation (empty optional stages pass). */
  valid: boolean;
  /** Whether the user has successfully moved past this stage, or it was restored before the active stage. */
  passed: boolean;
  /** Whether the stage has meaningful data or added rows. */
  hasInput: boolean;
  /** Whether this stage is currently open. */
  active: boolean;
  /** Whether validation has already been attempted and failed for this stage. */
  attempted: boolean;
  /** The preview step is never completed before the record is created. */
  preview?: boolean;
};

/**
 * Presentation state for a wizard step. Valid data alone is not enough for a
 * checkmark: the stage must also have been passed. Errors are only surfaced
 * after a failed validation attempt, or when invalid non-empty data was left
 * behind on an inactive stage.
 */
export function getStagePresentationState({
  valid,
  passed,
  hasInput,
  active,
  attempted,
  preview = false,
}: StagePresentationInput): WizardStepState {
  if (!valid) {
    if (attempted || (!active && hasInput)) return "error";
    return hasInput ? "inProgress" : "notStarted";
  }

  if (preview) return "inProgress";

  if (passed) return "complete";
  return hasInput ? "inProgress" : "notStarted";
}

export type SequentialStageAccess<TStage extends string> = {
  lockedStages: ReadonlySet<TStage>;
  firstIncomplete: TStage | null;
  isLocked: (stage: TStage) => boolean;
  resolve: (stage: TStage) => TStage;
};

/**
 * Locks every stage after the first stage that is not complete. The first
 * incomplete stage stays accessible so the admin can work on it, while later
 * stages are unreachable until it is explicitly completed or skipped.
 */
export function getSequentialStageAccess<TStage extends string>(
  stages: readonly TStage[],
  isComplete: (stage: TStage) => boolean,
): SequentialStageAccess<TStage> {
  const lockedStages = new Set<TStage>();
  let firstIncomplete: TStage | null = null;
  let blocked = false;

  stages.forEach((stage) => {
    if (blocked) {
      lockedStages.add(stage);
      return;
    }
    if (!isComplete(stage)) {
      firstIncomplete = stage;
      blocked = true;
    }
  });

  return {
    lockedStages,
    firstIncomplete,
    isLocked: (stage) => lockedStages.has(stage),
    resolve: (stage) =>
      lockedStages.has(stage) && firstIncomplete ? firstIncomplete : stage,
  };
}

import { validateExpressionForm } from "../model/form";
import type { ExpressionFormErrors, ExpressionFormValues } from "../model/types";
import type {
  ExpressionContentStage,
  ExpressionStage,
} from "./stage-nav";

export type StageState = "notStarted" | "inProgress" | "complete";

export const STAGE_STATE_LABELS: Record<StageState, string> = {
  complete: "Completed",
  inProgress: "In Progress",
  notStarted: "Not Started",
};

export function stageStateLabelKey(state: StageState): string {
  if (state === "complete") return "expressions.stages.complete";
  if (state === "inProgress") return "expressions.stages.inProgress";
  return "expressions.stages.notStarted";
}

export type IssueStage = ExpressionContentStage;

export type ExpressionStageIssue = {
  stage: IssueStage;
  field: string;
  message: string;
};

const DETAILS_ERROR_KEYS = new Set([
  "text",
  "kind",
  "meaning",
  "region",
  "answer",
  "originFolktaleId",
  "originNote",
]);

export function errorStageForField(field: string): IssueStage {
  if (field.startsWith("translations.")) return "translations";
  if (field.startsWith("words.")) return "words";
  if (field.startsWith("examples.")) return "examples";
  return "details";
}

export function errorsForStage(
  errors: ExpressionFormErrors,
  stage: ExpressionStage,
): ExpressionFormErrors {
  if (stage === "overview" || stage === "preview" || stage === "themes") {
    return {};
  }
  const scoped: ExpressionFormErrors = {};
  Object.entries(errors).forEach(([field, message]) => {
    if (!message) return;
    if (DETAILS_ERROR_KEYS.has(field) && stage === "details") {
      scoped[field] = message;
      return;
    }
    if (stage !== "details" && errorStageForField(field) === stage) {
      scoped[field] = message;
    }
  });
  return scoped;
}

export function collectExpressionIssues(
  values: ExpressionFormValues,
): ExpressionStageIssue[] {
  const errors = validateExpressionForm(values, "create");
  return Object.entries(errors)
    .filter(([, message]) => Boolean(message))
    .map(([field, message]) => ({
      stage: errorStageForField(field),
      field,
      message,
    }));
}

export function issuesByStage(
  issues: ExpressionStageIssue[],
): Record<IssueStage, number> {
  const counts: Record<IssueStage, number> = {
    details: 0,
    themes: 0,
    translations: 0,
    words: 0,
    examples: 0,
  };
  issues.forEach((issue) => {
    counts[issue.stage] += 1;
  });
  return counts;
}

function hasAnyDetailsInput(values: ExpressionFormValues): boolean {
  return (
    values.text.trim() !== "" ||
    values.meaning.trim() !== "" ||
    values.region.trim() !== "" ||
    values.answer.trim() !== "" ||
    values.variants.some((variant) => variant.trim() !== "") ||
    values.originFolktaleId.trim() !== "" ||
    values.originNote.trim() !== ""
  );
}

export function detailsStageState(values: ExpressionFormValues): StageState {
  const errors = errorsForStage(validateExpressionForm(values, "create"), "details");
  if (Object.keys(errors).length === 0) return "complete";
  return hasAnyDetailsInput(values) ? "inProgress" : "notStarted";
}

export function themesStageState(values: ExpressionFormValues): StageState {
  return values.themeIds.length > 0 ? "complete" : "notStarted";
}

export function translationsStageState(values: ExpressionFormValues): StageState {
  if (values.translations.length === 0) return "notStarted";
  const errors = errorsForStage(validateExpressionForm(values, "create"), "translations");
  return Object.keys(errors).length === 0 ? "complete" : "inProgress";
}

export function wordsStageState(values: ExpressionFormValues): StageState {
  if (values.words.length === 0) return "notStarted";
  const errors = errorsForStage(validateExpressionForm(values, "create"), "words");
  return Object.keys(errors).length === 0 ? "complete" : "inProgress";
}

export function examplesStageState(values: ExpressionFormValues): StageState {
  if (values.examples.length === 0) return "notStarted";
  const errors = errorsForStage(validateExpressionForm(values, "create"), "examples");
  return Object.keys(errors).length === 0 ? "complete" : "inProgress";
}

export function previewStageState(values: ExpressionFormValues): StageState {
  const errors = validateExpressionForm(values, "create");
  if (Object.keys(errors).length === 0) return "complete";
  const hasAny =
    hasAnyDetailsInput(values) ||
    values.themeIds.length > 0 ||
    values.translations.length > 0 ||
    values.words.length > 0 ||
    values.examples.length > 0;
  return hasAny ? "inProgress" : "notStarted";
}

export function stageState(
  stage: ExpressionStage,
  values: ExpressionFormValues,
): StageState {
  if (stage === "details") return detailsStageState(values);
  if (stage === "themes") return themesStageState(values);
  if (stage === "translations") return translationsStageState(values);
  if (stage === "words") return wordsStageState(values);
  if (stage === "examples") return examplesStageState(values);
  if (stage === "preview") return previewStageState(values);
  return "notStarted";
}

export function overviewContinueStage(values: ExpressionFormValues): ExpressionStage {
  const issues = collectExpressionIssues(values);
  if (issues.length > 0) return issues[0].stage;
  if (detailsStageState(values) !== "complete") return "details";
  return "preview";
}

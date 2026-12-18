import type { ExpressionStage } from "./stage-nav";

export const STAGE_LABEL_KEYS: Record<ExpressionStage, string> = {
  overview: "expressions.stages.overviewLabel",
  details: "expressions.stages.details",
  themes: "expressions.stages.themes",
  translations: "expressions.stages.translations",
  words: "expressions.stages.words",
  examples: "expressions.stages.examples",
  preview: "expressions.stages.preview",
};

export const STAGE_LABEL_FALLBACKS: Record<ExpressionStage, string> = {
  overview: "Overview",
  details: "Expression details",
  themes: "Themes",
  translations: "Translations",
  words: "Words",
  examples: "Examples",
  preview: "Preview",
};

export function stageLabel(
  t: (key: string, fallback?: string) => string,
  stage: ExpressionStage,
): string {
  return t(STAGE_LABEL_KEYS[stage], STAGE_LABEL_FALLBACKS[stage]);
}

export function stageHintKey(stage: ExpressionStage): string {
  return `expressions.stages.${stage}Hint`;
}

export function stageRowHintKey(stage: ExpressionStage): string {
  return `expressions.stages.${stage}RowHint`;
}

import { EXPRESSION_CREATE_PATH, EXPRESSIONS_LIST_PATH } from "../model/constants";

export const EXPRESSION_STAGE_ORDER = [
  "overview",
  "details",
  "themes",
  "translations",
  "words",
  "examples",
  "preview",
] as const;

export type ExpressionStage = (typeof EXPRESSION_STAGE_ORDER)[number];

export type ExpressionContentStage = Exclude<
  ExpressionStage,
  "overview" | "preview"
>;

export const EXPRESSION_CONTENT_STAGES: ExpressionContentStage[] = [
  "details",
  "themes",
  "translations",
  "words",
  "examples",
];

export function toExpressionStage(
  stage: string | null | undefined,
): ExpressionStage {
  return (
    EXPRESSION_STAGE_ORDER.find((item) => item === stage) ?? "overview"
  );
}

export function expressionStageHref(stage: ExpressionStage): string {
  return stage === "overview"
    ? EXPRESSION_CREATE_PATH
    : `${EXPRESSION_CREATE_PATH}?stage=${stage}`;
}

export function previousExpressionStageHref(
  stage: ExpressionStage | string | null | undefined,
): string {
  const step = toExpressionStage(stage);
  const index = EXPRESSION_STAGE_ORDER.indexOf(step);
  if (index <= 0) return EXPRESSIONS_LIST_PATH;
  return expressionStageHref(EXPRESSION_STAGE_ORDER[index - 1]);
}

export function nextExpressionStageHref(
  stage: ExpressionStage | string | null | undefined,
): string {
  const step = toExpressionStage(stage);
  const index = EXPRESSION_STAGE_ORDER.indexOf(step);
  if (index < 0 || index >= EXPRESSION_STAGE_ORDER.length - 1) {
    return EXPRESSIONS_LIST_PATH;
  }
  return expressionStageHref(EXPRESSION_STAGE_ORDER[index + 1]);
}

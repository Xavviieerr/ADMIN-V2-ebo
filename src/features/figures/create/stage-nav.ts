import type { FigureInfoStage } from "@/features/shared";
import { FIGURES_ADD_PATH, FIGURES_LIST_PATH } from "../model/routes";

export { FIGURES_ADD_PATH, FIGURES_LIST_PATH };
export { figureDetailHref, figureEditHref } from "../model/routes";

// Canonical wizard order. `overview` is the stages table shown at the bare
// /figures/add URL (no ?stage=), so it sits outside the ?stage= values but
// still participates in traversal.
export const FIGURE_STAGE_ORDER = [
  "overview",
  "basicInfo",
  "biography",
  "family",
  "timelineLinks",
  "preview",
] as const;

export type FigureStageStep = (typeof FIGURE_STAGE_ORDER)[number];

/** Normalise a ?stage= value (possibly missing/garbage) onto the known order. */
export function toStageStep(stage: FigureInfoStage | string | undefined): FigureStageStep {
  const found = FIGURE_STAGE_ORDER.find((s) => s === stage);
  return found ?? "overview";
}

export function stageHref(step: FigureStageStep): string {
  return step === "overview" ? FIGURES_ADD_PATH : `${FIGURES_ADD_PATH}?stage=${step}`;
}

/**
 * Where the Back button should land for a given stage: the previous step in
 * the wizard, or the figures list when already at the first step. This is what
 * makes Back traverse instead of always dumping the user on the list.
 */
export function previousStageHref(stage: FigureInfoStage | string | undefined): string {
  const step = toStageStep(stage);
  const index = FIGURE_STAGE_ORDER.indexOf(step);
  if (index <= 0) return FIGURES_LIST_PATH;
  return stageHref(FIGURE_STAGE_ORDER[index - 1]);
}

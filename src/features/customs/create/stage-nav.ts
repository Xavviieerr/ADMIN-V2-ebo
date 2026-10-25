import { CUSTOMS_ADD_PATH, CUSTOMS_LIST_PATH } from "../model/constants";

export const CUSTOM_STAGE_ORDER = [
  "overview",
  "basicDetails",
  "media",
  "sections",
  "preview",
] as const;

export type CustomStage = (typeof CUSTOM_STAGE_ORDER)[number];

/** Normalise a possibly missing/garbage `?stage=` value. */
export function toCustomStage(stage: string | null | undefined): CustomStage {
  return (
    CUSTOM_STAGE_ORDER.find((item) => item === stage) ?? "overview"
  );
}

export function customStageHref(step: CustomStage): string {
  return step === "overview"
    ? CUSTOMS_ADD_PATH
    : `${CUSTOMS_ADD_PATH}?stage=${step}`;
}

/** Back walks the wizard backwards, or returns to the list from the overview. */
export function previousCustomStageHref(
  stage: CustomStage | string | null | undefined,
): string {
  const step = toCustomStage(stage);
  const index = CUSTOM_STAGE_ORDER.indexOf(step);
  if (index <= 0) return CUSTOMS_LIST_PATH;
  return customStageHref(CUSTOM_STAGE_ORDER[index - 1]);
}

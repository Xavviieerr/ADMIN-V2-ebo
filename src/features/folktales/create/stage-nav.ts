import { FOLKTALES_ADD_PATH, FOLKTALES_LIST_PATH } from "../model/constants";

export const FOLKTALE_STAGE_ORDER = [
  "overview",
  "details",
  // Illustrations are created before the story so the writer can drop finished
  // artwork into the body instead of inventing marker names.
  "illustrations",
  "story",
  "media",
  "characters",
  "glossary",
  "preview",
] as const;

export type FolktaleStage = (typeof FOLKTALE_STAGE_ORDER)[number];

/** Normalise a possibly missing/garbage `?stage=` value. */
export function toFolktaleStage(
  stage: string | null | undefined,
): FolktaleStage {
  return FOLKTALE_STAGE_ORDER.find((item) => item === stage) ?? "overview";
}

export function folktaleStageHref(step: FolktaleStage): string {
  return step === "overview"
    ? FOLKTALES_ADD_PATH
    : `${FOLKTALES_ADD_PATH}?stage=${step}`;
}

/** Back walks the wizard backwards, or returns to the list from the overview. */
export function previousFolktaleStageHref(
  stage: FolktaleStage | string | null | undefined,
): string {
  const step = toFolktaleStage(stage);
  const index = FOLKTALE_STAGE_ORDER.indexOf(step);
  if (index <= 0) return FOLKTALES_LIST_PATH;
  return folktaleStageHref(FOLKTALE_STAGE_ORDER[index - 1]);
}

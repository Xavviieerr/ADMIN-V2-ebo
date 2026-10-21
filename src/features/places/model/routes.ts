// Canonical places routes. Kept in the model layer so list, detail, edit,
// claims and the create wizard all build links from one place.

export const PLACES_LIST_PATH = "/guonopedia/places";
export const PLACES_ADD_PATH = `${PLACES_LIST_PATH}/add`;
export const PLACES_CLAIMS_PATH = `${PLACES_LIST_PATH}/claims`;

export function placeDetailHref(id: string): string {
  return `${PLACES_LIST_PATH}/${id}`;
}

export function placeEditHref(id: string): string {
  return `${PLACES_LIST_PATH}/${id}/edit`;
}

/** Detail route plus an optional tab query. */
export function placeTabHref(id: string, tab: string): string {
  return `${placeDetailHref(id)}?tab=${tab}`;
}

/** Create-wizard stage URL. A missing/empty stage is the stages overview. */
export function placeStageHref(stage?: string): string {
  return stage ? `${PLACES_ADD_PATH}?stage=${stage}` : PLACES_ADD_PATH;
}

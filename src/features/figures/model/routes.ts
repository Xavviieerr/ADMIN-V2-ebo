// Canonical figures routes. Kept in the model layer so list, detail, edit and
// the create wizard all build links from one place.

export const FIGURES_LIST_PATH = "/guonopedia/figures";
export const FIGURES_ADD_PATH = `${FIGURES_LIST_PATH}/add`;

export function figureDetailHref(id: string): string {
  return `${FIGURES_LIST_PATH}/${id}`;
}

export function figureEditHref(id: string): string {
  return `${FIGURES_LIST_PATH}/${id}/edit`;
}

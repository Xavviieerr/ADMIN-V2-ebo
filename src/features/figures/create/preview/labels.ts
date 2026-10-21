import {
  figureGenderLabel,
  figureOccupationLabel,
  figureRelationshipLabel,
} from "../../model/filter-options";

/**
 * Preview-only display formatting. The detail/summary views show a friendly
 * placeholder ("No information available") instead of the table's em dash, so
 * these wrappers keep that rule in one place.
 */
export function previewOccupation(
  value: string | undefined,
  locale: "en" | "urh",
  empty: string,
): string {
  return value ? figureOccupationLabel(value, locale) : empty;
}

export function previewGender(
  value: string | undefined,
  locale: "en" | "urh",
  empty: string,
): string {
  return value ? figureGenderLabel(value, locale) : empty;
}

export function previewRelationship(
  value: string | undefined,
  locale: "en" | "urh",
  empty: string,
): string {
  return value ? figureRelationshipLabel(value, locale) : empty;
}

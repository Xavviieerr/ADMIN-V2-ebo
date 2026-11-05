// Filter/sort vocabulary for the figures list. Values are backend contract literals.

export type FilterOption = {
  labelKey?: string;
  label: string;
  value: string;
};

/**
 * Shared shape for the two fixed backend enums (occupation and family
 * relationship). They carry their own display pair because the contract is a
 * fixed set of Urhobo literals (verified: occupation `ọdjonẹ`, NOT the older
 * `ọdụjonẹ`, which is rejected 400 on POST /figures). UI shows `ur` or `en`
 * depending on the active locale; `value` is always the contract literal and
 * is the only thing that ever reaches the query string or the API body.
 */
export type FigureEnumOption = {
  labelKey?: string;
  /** Urhobo display label. */
  ur: string;
  /** English display label. */
  en: string;
  /** Backend contract literal — the only value ever sent. */
  value: string;
};

export const FIGURE_OCCUPATION_OPTIONS: FigureEnumOption[] = [
  { labelKey: "common.all", ur: "Eje", en: "All", value: "" },
  { ur: "Ọsẹghe", en: "Success / achievement", value: "ọseghe" },
  { ur: "Ọdụjonẹ", en: "Farmer", value: "ọdjonẹ" },
  { ur: "Ọsoine", en: "Trader / businessperson", value: "ọsoine" },
  { ur: "Ọboine", en: "Hunter", value: "ọboine" },
  { ur: "Ọyona", en: "Politician / leader", value: "ọyona" },
  { ur: "Ọchueki", en: "Helper / assistant", value: "ọchueki" },
  { ur: "Ovie iku", en: "Traditional ruler / chief", value: "ovie iku" },
  { ur: "Ovie", en: "King / ruler", value: "ovie" },
  { ur: "Ọfa", en: "Other / another", value: "ọfa" },
  { ur: "Activist", en: "Activist", value: "activist" },
  { ur: "Academia", en: "Academia", value: "academia" },
  { ur: "Religious", en: "Religious", value: "religious" },
  { ur: "Military", en: "Military", value: "military" },
];

export const FIGURE_STATUS_OPTIONS: FilterOption[] = [
  { labelKey: "common.all", label: "All", value: "" },
  { labelKey: "common.dictionary.pending", label: "Pending", value: "pending" },
  { labelKey: "common.approved", label: "Approved", value: "approved" },
  { labelKey: "common.dictionary.rejected", label: "Rejected", value: "rejected" },
];

/** Sort choices for the figures list. A blank value sends no sort params. */
export const FIGURE_SORT_OPTIONS: FilterOption[] = [
  { labelKey: "common.sortDefault", label: "Default order", value: "" },
  { labelKey: "common.sortFullNameAZ", label: "Full name (A–Z)", value: "fullName" },
  { labelKey: "common.sortNewestFirst", label: "Newest first", value: "createdAt" },
];

/** Direction paired with each non-blank sort field. */
export const FIGURE_SORT_DIR: Record<string, string> = {
  fullName: "ASC",
  createdAt: "DESC",
};

export const FIGURE_GENDER_OPTIONS: FigureEnumOption[] = [
  { ur: "Ọshare", en: "Male", value: "male" },
  { ur: "Ọghẹnẹ", en: "Female", value: "female" },
  { ur: "Ọfa", en: "Other", value: "other" },
];

/**
 * Gender choices offered in the pickers. The backend still accepts `other`
 * (and older records may carry it), but the client only offers male/female —
 * so `other` is surfaced solely when it is the already-saved value.
 */
export function figureGenderPickerOptions(current?: string): FigureEnumOption[] {
  return FIGURE_GENDER_OPTIONS.filter(
    (option) => option.value !== "other" || current === "other",
  );
}

/** Display label for a gender option in the active locale. */
export function figureGenderDisplay(
  option: FigureEnumOption,
  locale: "en" | "urh",
): string {
  return figureEnumDisplay(option, locale);
}

/** Locale-aware label for a gender VALUE (falls back to the raw value). */
export function figureGenderLabel(
  value: string | null | undefined,
  locale: "en" | "urh" = "en",
): string {
  if (!value) return "—";
  const option = FIGURE_GENDER_OPTIONS.find((o) => o.value === value);
  return option ? figureEnumDisplay(option, locale) : value;
}

/**
 * Family relationship, same shape as occupation: the backend contract is a
 * fixed enum of Urhobo literals, verified against POST /figures —
 * `ọsẹ, oni, orivẹ, ex_spouse, ọmọ, oniovo, ọsẹ ode, oni ode, uvwiomọ,
 * oniosẹ, onioni, uyuvwi, ọse, ọfa`.
 *
 * The previously-coded `parent | spouse | child | sibling | relative | other`
 * set was WRONG: only `ex_spouse` overlapped, so every other choice returned
 * 400 and the Family stage could never be saved.
 *
 * English meanings are best-effort: the codebase carries no authoritative
 * glossary for these terms (the legacy relations list was bare literals), so
 * they were supplied as tentative mappings and should be reviewed by a
 * native speaker. `value` — the contract literal — is never changed by this.
 */
export const FIGURE_RELATIONSHIP_OPTIONS: FigureEnumOption[] = [
  { ur: "ọsẹ", en: "Father", value: "ọsẹ" },
  { ur: "oni", en: "Mother", value: "oni" },
  { ur: "orivẹ", en: "Sibling / relative", value: "orivẹ" },
  { ur: "Ex-spouse", en: "Ex-spouse", value: "ex_spouse" },
  { ur: "ọmọ", en: "Child", value: "ọmọ" },
  { ur: "oniovo", en: "Sibling", value: "oniovo" },
  { ur: "ọsẹ ode", en: "Male relative", value: "ọsẹ ode" },
  { ur: "oni ode", en: "Female relative", value: "oni ode" },
  { ur: "uvwiomọ", en: "Child / offspring", value: "uvwiomọ" },
  { ur: "oniosẹ", en: "Paternal relative", value: "oniosẹ" },
  { ur: "onioni", en: "Maternal relative", value: "onioni" },
  { ur: "uyuvwi", en: "Spouse / partner", value: "uyuvwi" },
  { ur: "ọse", en: "Father / parent", value: "ọse" },
  { ur: "ọfa", en: "Other", value: "ọfa" },
];

/** Display label for an enum option in the active locale. */
function figureEnumDisplay(option: FigureEnumOption, locale: "en" | "urh"): string {
  return locale === "urh" ? option.ur : option.en;
}

/** Display label for an occupation option in the active locale. */
export function figureOccupationDisplay(
  option: FigureEnumOption,
  locale: "en" | "urh",
): string {
  return figureEnumDisplay(option, locale);
}

/** Display label for a relationship option in the active locale. */
export function figureRelationshipDisplay(
  option: FigureEnumOption,
  locale: "en" | "urh",
): string {
  return figureEnumDisplay(option, locale);
}

/**
 * Locale-aware label for an occupation VALUE. Unknown literals fall back to
 * the raw value (never blank), and empty values render as an em dash so the
 * column stays aligned.
 */
export function figureOccupationLabel(
  value: string | null | undefined,
  locale: "en" | "urh" = "en",
): string {
  if (!value) return "—";
  const option = FIGURE_OCCUPATION_OPTIONS.find((o) => o.value === value);
  return option ? figureEnumDisplay(option, locale) : value;
}

/** Locale-aware label for a family relationship VALUE. */
export function figureRelationshipLabel(
  value: string | null | undefined,
  locale: "en" | "urh" = "en",
): string {
  if (!value) return "—";
  const option = FIGURE_RELATIONSHIP_OPTIONS.find((o) => o.value === value);
  return option ? figureEnumDisplay(option, locale) : value;
}

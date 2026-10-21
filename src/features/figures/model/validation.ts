// Client-side validation for the Figures create/edit flows.
// Returns i18n KEYS (callers translate at toast time via t(key, fallback)).
//
// Every rule here mirrors a constraint verified against POST /figures — the
// client catches problems before the round-trip so the admin never sees a
// bare 400. Being slightly stricter than the API is intentional where it
// improves the form (e.g. a named family member).

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export const FIGURE_VALIDATION_EN: Record<string, string> = {
  "figures.validation.nameRequired": "Full name is required",
  "figures.validation.nameMin": "Full name must be at least 2 characters",
  "figures.validation.shortBioRequired": "Short bio is required",
  "figures.validation.shortBioMin": "Short bio must be at least 10 characters",
  "figures.validation.introRequired": "Introduction is required",
  "figures.validation.occupationRequired": "Occupation is required",
  "figures.validation.genderInvalid": "Gender must be male, female, or other",
  "figures.validation.dateInvalid":
    "Date must be YYYY-MM-DD (e.g. 1944-01-02) or a BC year (e.g. 399 BC), or left empty",
  "figures.validation.reasonRequired": "A reason is required",
  "figures.validation.sectionTitleRequired": "A section title is required",
  "figures.validation.sectionTitleMin": "A section title must be at least 2 characters",
  "figures.validation.entryRequired": "An entry needs a title and content",
  "figures.validation.entryTitleMin": "An entry title must be at least 2 characters",
  "figures.validation.entryContentMin": "Entry content must be at least 10 characters",
  "figures.validation.familyNameRequired": "A family member name is required",
  "figures.validation.timelineYearRequired": "A timeline year is required",
  "figures.validation.linkTitleRequired": "A link title is required",
  "figures.validation.linkUrlInvalid": "Link URL must be a full web address (https://…)",
  "figures.validation.genericRequired": "Please fill in all required fields",
};

// Backend accepts exactly these two shapes (verified). A bare year such as
// "1944" is rejected, and empty strings are rejected too — so blank must be
// omitted rather than sent.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const BC_RE = /^\d{1,4} BC$/;

/** Empty is valid because the payload builder omits the key entirely. */
function isValidFigureDate(value: string | null | undefined): boolean {
  if (value === undefined || value === null || value.trim() === "") return true;
  const v = value.trim();
  return DATE_RE.test(v) || BC_RE.test(v);
}

export type FigureBasicInput = {
  fullName?: string;
  shortBio?: string;
  introBio?: string;
  occupation?: string;
  gender?: string;
  dateOfBirth?: string | null;
  dateOfDeath?: string | null;
  causeOfDeath?: string | null;
};

const MIN_SHORT_BIO = 10;

export function validateFigureBasic(data: FigureBasicInput): ValidationErrors<Record<string, string>> {
  const errors: ValidationErrors<Record<string, string>> = {};

  if (!data.fullName?.trim()) errors.fullName = "figures.validation.nameRequired";
  else if (data.fullName.trim().length < 2) errors.fullName = "figures.validation.nameMin";

  if (!data.shortBio?.trim()) errors.shortBio = "figures.validation.shortBioRequired";
  else if (data.shortBio.trim().length < MIN_SHORT_BIO)
    errors.shortBio = "figures.validation.shortBioMin";

  // Optional upstream (an omitted introBio is accepted), but the form asks for
  // one, so we surface it here rather than silently storing a hollow record.
  if (!data.introBio?.trim()) errors.introBio = "figures.validation.introRequired";

  if (!data.occupation?.trim()) errors.occupation = "figures.validation.occupationRequired";

  if (data.gender && !["male", "female", "other"].includes(data.gender))
    errors.gender = "figures.validation.genderInvalid";

  if (!isValidFigureDate(data.dateOfBirth ?? undefined))
    errors.dateOfBirth = "figures.validation.dateInvalid";
  if (!isValidFigureDate(data.dateOfDeath ?? undefined))
    errors.dateOfDeath = "figures.validation.dateInvalid";

  return errors;
}

/**
 * A link URL, when present, must be a fully-qualified http(s) address: the
 * backend rejects an empty or relative one with `url must be a URL address`.
 * Blank is valid — the payload builder omits the key.
 */
export function isValidExternalUrl(url: string | undefined | null): boolean {
  const value = (url ?? "").trim();
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** Returns the first offending link's error key, or null when all are fine. */
export function validateExternalLinks(
  links: { url?: string }[] | undefined,
): string | null {
  const bad = (links ?? []).some((l) => !isValidExternalUrl(l.url));
  return bad ? "figures.validation.linkUrlInvalid" : null;
}

export function validateReason(reason: string | undefined): string | null {
  if (!reason?.trim()) return "figures.validation.reasonRequired";
  return null;
}

// ---------------------------------------------------------------------------
// Create-wizard row rules
//
// Kept here (next to the basic-info rules) so stages, hooks and the stage
// status helper share one copy of every backend-verified threshold. Each
// helper returns an i18n key or null, matching the rest of this module.
// ---------------------------------------------------------------------------

/** Backend minimums verified against POST /figures. */
export const FIGURE_MIN_SECTION_TITLE = 2;
export const FIGURE_MIN_ENTRY_TITLE = 2;
export const FIGURE_MIN_ENTRY_CONTENT = 10;

/** First relationship in the verified backend enum; also the form default. */
export const FIGURE_DEFAULT_RELATIONSHIP = "ọsẹ";

export function validateBiographySection(title: string): string | null {
  return title.trim().length < FIGURE_MIN_SECTION_TITLE
    ? "figures.validation.sectionTitleMin"
    : null;
}

export function validateBiographyEntry(
  title: string,
  content: string,
): string | null {
  if (title.trim().length < FIGURE_MIN_ENTRY_TITLE) {
    return "figures.validation.entryTitleMin";
  }
  if (content.trim().length < FIGURE_MIN_ENTRY_CONTENT) {
    return "figures.validation.entryContentMin";
  }
  return null;
}

export function validateFamilyMember(name: string): string | null {
  return name.trim() ? null : "figures.validation.familyNameRequired";
}

export function validateTimelineEvent(year: string): string | null {
  return year.trim() ? null : "figures.validation.timelineYearRequired";
}

export function validateExternalLink(
  title: string,
  url: string | undefined | null,
): string | null {
  if (!title.trim()) return "figures.validation.linkTitleRequired";
  if (!isValidExternalUrl(url)) return "figures.validation.linkUrlInvalid";
  return null;
}

// Client-side validation for the Folktales create/edit/child flows.
// Returns i18n KEYS; callers translate at display/toast time via
// t(key, FOLKTALE_VALIDATION_EN[key] ?? key).
//
// Every rule mirrors a constraint verified against POST /folktales and the
// nested sub-resources. Cross-checks that only the backend performs on
// `submit` (body anchors ↔ illustrations) are also replicated here so the
// admin can fix the problem before the request fails.

import {
  FOLKTALE_ANCHOR_PATTERN,
  FOLKTALE_BODY_MIN,
  FOLKTALE_CHARACTER_ROLES,
  FOLKTALE_GLOSSARY_TERM_MIN,
  FOLKTALE_SUMMARY_MAX,
  FOLKTALE_SUMMARY_MIN,
  FOLKTALE_TITLE_MIN,
  FOLKTALE_TYPES,
  type FolktaleType,
} from "./constants";

export const FOLKTALE_IMAGE_MAX_BYTES = 500 * 1024;

export function isFolktaleImageTooLarge(file: { size: number }): boolean {
  return file.size > FOLKTALE_IMAGE_MAX_BYTES;
}

export const FOLKTALE_VALIDATION_EN: Record<string, string> = {
  "folktales.validation.titleRequired": "Title is required",
  "folktales.validation.titleMin": "Title must be at least 2 characters",
  "folktales.validation.summaryRequired": "A summary is required",
  "folktales.validation.summaryMin": "Summary must be at least 10 characters",
  "folktales.validation.summaryMax": "Summary must be 500 characters or fewer",
  "folktales.validation.typeRequired": "Select a folktale type",
  "folktales.validation.bodyRequired": "The story body is required",
  "folktales.validation.bodyMin": "The story body must be at least 50 characters",
  "folktales.validation.bodyAnchorInvalid":
    "Anchor keys may only contain lowercase letters, numbers and hyphens",
  "folktales.validation.anchorDuplicate": "Every anchor key must be unique",
  "folktales.validation.anchorMissingInIllustrations":
    "The body uses an anchor that has no illustration",
  "folktales.validation.anchorMissingInBody":
    "An illustration has an anchor that is not used in the body",
  "folktales.validation.reasonRequired": "A reason is required",
  "folktales.validation.illustrationImageRequired":
    "Add an image for every illustration",
  "folktales.validation.anchorInvalid":
    "Anchor keys may only contain lowercase letters, numbers and hyphens",
  "folktales.validation.characterNameRequired": "A character name is required",
  "folktales.validation.characterRoleRequired": "Select a character role",
  "folktales.validation.glossaryTermRequired": "A glossary term is required",
  "folktales.validation.glossaryPronunciationRequired":
    "Add a pronunciation for every glossary term",
  "folktales.validation.glossaryWordRequired":
    "Choose the dictionary word this term explains",
  "folktales.validation.glossaryWordInvalid":
    "The linked dictionary word is invalid — pick it again",
  "folktales.validation.audioUrlInvalid":
    "Audio must be a full web address (https://…)",
  "folktales.validation.audioDurationInvalid":
    "Audio duration must be a whole number of seconds",
  "folktales.validation.collectedYearInvalid":
    "Collected year must be a four-digit year (for example 2022)",
  "folktales.validation.imageUploadFailed": "Failed to upload image",
  "folktales.validation.invalidImage": "Please select an image file",
  "folktales.validation.fileTooLarge": "Images must be 500 KB or smaller",
  "folktales.validation.imageRequired": "Add an image first",
};

export type FolktaleCoreInput = {
  title?: string;
  summary?: string;
  type?: string;
  collectedYear?: string;
  audioUrl?: string;
  audioDurationSeconds?: string;
};

export type FolktaleCoreErrors = Partial<
  Record<keyof FolktaleCoreInput, string>
>;

function isFolktaleType(value: string | undefined): value is FolktaleType {
  return !!value && (FOLKTALE_TYPES as readonly string[]).includes(value);
}

export function validateFolktaleIdentity(
  data: FolktaleCoreInput,
): FolktaleCoreErrors {
  const errors: FolktaleCoreErrors = {};

  const title = data.title?.trim() ?? "";
  if (!title) errors.title = "folktales.validation.titleRequired";
  else if (title.length < FOLKTALE_TITLE_MIN)
    errors.title = "folktales.validation.titleMin";

  const summary = data.summary?.trim() ?? "";
  if (!summary) errors.summary = "folktales.validation.summaryRequired";
  else if (summary.length < FOLKTALE_SUMMARY_MIN)
    errors.summary = "folktales.validation.summaryMin";
  else if (summary.length > FOLKTALE_SUMMARY_MAX)
    errors.summary = "folktales.validation.summaryMax";

  if (!isFolktaleType(data.type))
    errors.type = "folktales.validation.typeRequired";

  const collectedYear = data.collectedYear?.trim() ?? "";
  if (collectedYear && !/^\d{4}$/.test(collectedYear))
    errors.collectedYear = "folktales.validation.collectedYearInvalid";

  return errors;
}

/** Audio lives on the media stage, so it is validated separately. */
export function validateFolktaleMedia(
  data: FolktaleCoreInput,
): FolktaleCoreErrors {
  const errors: FolktaleCoreErrors = {};

  const audioUrlError = validateAudioUrl(data.audioUrl);
  if (audioUrlError) errors.audioUrl = audioUrlError;

  const durationError = validateAudioDuration(data.audioDurationSeconds);
  if (durationError) errors.audioDurationSeconds = durationError;

  return errors;
}

/** Full core validation, used by the single-page edit form. */
export function validateFolktaleCore(
  data: FolktaleCoreInput,
): FolktaleCoreErrors {
  return {
    ...validateFolktaleIdentity(data),
    ...validateFolktaleMedia(data),
  };
}

export function validateStoryBody(body: string | undefined): string | null {
  const value = body?.trim() ?? "";
  if (!value) return "folktales.validation.bodyRequired";
  if (value.length < FOLKTALE_BODY_MIN)
    return "folktales.validation.bodyMin";
  return null;
}

export function validateReason(reason: string | undefined): string | null {
  return reason?.trim() ? null : "folktales.validation.reasonRequired";
}

export function validateAnchorKey(anchorKey: string | undefined): string | null {
  const value = anchorKey?.trim() ?? "";
  if (!value) return null;
  return FOLKTALE_ANCHOR_PATTERN.test(value)
    ? null
    : "folktales.validation.anchorInvalid";
}

export function validateIllustration(input: {
  anchorKey?: string;
  imageUrl?: string;
}): string | null {
  if (!input.imageUrl?.trim())
    return "folktales.validation.illustrationImageRequired";
  return validateAnchorKey(input.anchorKey);
}

export function validateCharacter(
  name: string | undefined,
  role: string | undefined,
): string | null {
  if (!name?.trim()) return "folktales.validation.characterNameRequired";
  if (
    !role ||
    !(FOLKTALE_CHARACTER_ROLES as readonly string[]).includes(role)
  ) {
    return "folktales.validation.characterRoleRequired";
  }
  return null;
}

export function validateGlossaryTerm(
  input:
    | string
    | {
        term?: string;
        pronunciation?: string;
        linkedWordId?: string;
      }
    | undefined,
): string | null {
  const value =
    typeof input === "string" ? input.trim() : (input?.term?.trim() ?? "");
  if (value.length < FOLKTALE_GLOSSARY_TERM_MIN)
    return "folktales.validation.glossaryTermRequired";

  // Legacy call sites only pass the term; the full record is checked when one
  // is available so a row cannot look valid while its payload is not.
  if (input === undefined || typeof input === "string") return null;

  if (!input.pronunciation?.trim())
    return "folktales.validation.glossaryPronunciationRequired";
  if (!input.linkedWordId?.trim())
    return "folktales.validation.glossaryWordRequired";
  if (!isFolktaleUuid(input.linkedWordId))
    return "folktales.validation.glossaryWordInvalid";
  return null;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True when the API's `linkedWordId` points at a real dictionary word. */
export function isFolktaleUuid(value: string | null | undefined): boolean {
  return UUID_PATTERN.test((value ?? "").trim());
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateAudioUrl(url: string | undefined): string | null {
  return isValidHttpUrl(url ?? "")
    ? null
    : "folktales.validation.audioUrlInvalid";
}

export function validateAudioDuration(
  duration: string | number | undefined,
): string | null {
  if (duration === undefined || duration === "" || duration === null) return null;
  const value = typeof duration === "number" ? duration : Number(duration);
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
    return "folktales.validation.audioDurationInvalid";
  }
  return null;
}

export function validateCollectedYear(year: string | undefined): string | null {
  const value = year?.trim() ?? "";
  if (!value) return null;
  return /^\d{4}$/.test(value)
    ? null
    : "folktales.validation.collectedYearInvalid";
}

// ---------------------------------------------------------------------------
// Anchor ↔ illustration cross-checks
// ---------------------------------------------------------------------------

const ANCHOR_PATTERN = /\{\{\s*([^{}]*?)\s*\}\}/g;

/** Extracts every `{{anchor}}` marker from the body, in reading order. */
export function extractAnchors(body: string): string[] {
  const anchors: string[] = [];
  ANCHOR_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = ANCHOR_PATTERN.exec(body ?? "")) !== null) {
    const value = match[1]?.trim();
    if (value) anchors.push(value);
  }
  return anchors;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Places an `{{anchor}}` marker at the caret (or the end of the body). The
 * marker always lands on its own line, which is how the reader renderer splits
 * the story. No-op when the anchor is already used.
 */
export function insertIllustrationAnchor(
  body: string,
  anchorKey: string,
  position?: number,
): string {
  const key = anchorKey.trim();
  if (!key) return body ?? "";
  const source = body ?? "";
  if (extractAnchors(source).includes(key)) return source;

  const marker = `{{${key}}}`;
  const at = Math.min(Math.max(position ?? source.length, 0), source.length);
  const before = source.slice(0, at);
  const after = source.slice(at);
  const prefix = !before || /\n\s*$/.test(before) ? "" : "\n\n";
  const suffix = !after || /^\s*\n/.test(after) ? "" : "\n\n";
  return `${before}${prefix}${marker}${suffix}${after}`;
}

/** Removes every marker for one illustration and tidies the blank lines. */
export function removeIllustrationAnchor(
  body: string,
  anchorKey: string,
): string {
  const key = anchorKey.trim();
  if (!key) return body ?? "";
  const pattern = new RegExp(`\\{\\{\\s*${escapeRegExp(key)}\\s*\\}\\}`, "g");
  return (body ?? "")
    .replace(pattern, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type AnchorIssues = {
  /** Body anchors with no matching illustration. */
  missingInIllustrations: string[];
  /** Illustration anchors that never appear in the body. */
  missingInBody: string[];
  /** Anchors used more than once across the illustrations. */
  duplicates: string[];
  /** Anchors that contain invalid characters. */
  invalid: string[];
};

export function findAnchorIssues(
  body: string,
  illustrationAnchorKeys: (string | null | undefined)[],
): AnchorIssues {
  const bodyAnchors = extractAnchors(body);
  const illustrationAnchors = illustrationAnchorKeys
    .map((value) => (value ?? "").trim())
    .filter(Boolean);

  const counts = new Map<string, number>();
  illustrationAnchors.forEach((anchor) => {
    counts.set(anchor, (counts.get(anchor) ?? 0) + 1);
  });

  return {
    missingInIllustrations: Array.from(new Set(bodyAnchors)).filter(
      (anchor) => !counts.has(anchor),
    ),
    missingInBody: Array.from(new Set(illustrationAnchors)).filter(
      (anchor) => !bodyAnchors.includes(anchor),
    ),
    duplicates: Array.from(counts.entries())
      .filter(([, count]) => count > 1)
      .map(([anchor]) => anchor),
    invalid: Array.from(
      new Set([...bodyAnchors, ...illustrationAnchors]),
    ).filter((anchor) => !FOLKTALE_ANCHOR_PATTERN.test(anchor)),
  };
}

export function hasAnchorIssues(issues: AnchorIssues): boolean {
  return (
    issues.missingInIllustrations.length > 0 ||
    issues.missingInBody.length > 0 ||
    issues.duplicates.length > 0 ||
    issues.invalid.length > 0
  );
}

/**
 * Human-readable summary of anchor problems, in the admin's current language
 * where a key exists. Returns "" when everything matches.
 */
export function describeAnchorIssues(
  issues: AnchorIssues,
  translate: (key: string) => string,
): string {
  const parts: string[] = [];
  if (issues.invalid.length > 0) {
    parts.push(
      `${translate("folktales.validation.anchorInvalid")}: ${issues.invalid.join(", ")}`,
    );
  }
  if (issues.duplicates.length > 0) {
    parts.push(
      `${translate("folktales.validation.anchorDuplicate")}: ${issues.duplicates.join(", ")}`,
    );
  }
  if (issues.missingInIllustrations.length > 0) {
    parts.push(
      `${translate("folktales.validation.anchorMissingInIllustrations")}: ${issues.missingInIllustrations.join(", ")}`,
    );
  }
  if (issues.missingInBody.length > 0) {
    parts.push(
      `${translate("folktales.validation.anchorMissingInBody")}: ${issues.missingInBody.join(", ")}`,
    );
  }
  return parts.join(". ");
}

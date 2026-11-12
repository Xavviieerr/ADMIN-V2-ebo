// Contract literals, filter vocabulary and canonical routes for Folktales.
//
// Verified against the development API (Swagger + live probes):
// - 14 folktale `type` literals (POST /folktales 400s on anything else).
// - Statuses are draft | submitted (legacy) | pending | approved | rejected |
//   archived. `submitted` is treated as `pending` throughout the UI.
// - Character roles are protagonist | antagonist | supporting | minor | other;
//   `role` is required when creating a character.
// - The list supports only page, limit, search, type and status. It has no
//   sort parameters, so this feature intentionally ships without sorting.
// - There is no folktale image upload endpoint yet. The interim upload path
//   below is the only place that needs to change when one is added.

export const FOLKTALE_TYPES = [
  "trickster",
  "origin_myth",
  "animal_fable",
  "moral_tale",
  "legend",
  "supernatural",
  "historical",
  "adventure",
  "comedy",
  "romance",
  "mystery",
  "tragedy",
  "fairy_tale",
  "other",
] as const;

export type FolktaleType = (typeof FOLKTALE_TYPES)[number];

export const FOLKTALE_STATUSES = [
  "draft",
  "submitted",
  "pending",
  "approved",
  "rejected",
  "archived",
] as const;

export type FolktaleStatus = (typeof FOLKTALE_STATUSES)[number];

/** Status values the backend accepts as a list filter. */
export const FOLKTALE_FILTER_STATUSES = [
  "draft",
  "pending",
  "approved",
  "rejected",
  "archived",
] as const;

export const FOLKTALE_CHARACTER_ROLES = [
  "protagonist",
  "antagonist",
  "supporting",
  "minor",
  "other",
] as const;

export type FolktaleCharacterRole = (typeof FOLKTALE_CHARACTER_ROLES)[number];

/** Backend default is 10. */
export const FOLKTALES_LIST_LIMIT = 10;

// ---------------------------------------------------------------------------
// Validation limits (mirrored by model/validation.ts)
// ---------------------------------------------------------------------------

export const FOLKTALE_TITLE_MIN = 2;
export const FOLKTALE_SUMMARY_MIN = 10;
export const FOLKTALE_SUMMARY_MAX = 500;
export const FOLKTALE_BODY_MIN = 50;
export const FOLKTALE_GLOSSARY_TERM_MIN = 1;
export const FOLKTALE_ANCHOR_PATTERN = /^[a-z0-9-]+$/;

// ---------------------------------------------------------------------------
// Uploads and known backend gaps
// ---------------------------------------------------------------------------

/**
 * Swap this single value when the backend ships `POST /folktales/image/upload`.
 * The response shape is expected to stay compatible with the image-size object
 * returned by the customs uploader (`thumbnail|small|medium|large|original`).
 */
export const FOLKTALE_IMAGE_UPLOAD_PATH = "/customs/image/upload";

/**
 * The backend currently accepts `narratorBio` and `narratorImage` but drops
 * them from every response. Until that is fixed the fields stay in the form,
 * types and payload builders, but are not sent to the API. Flip this to `true`
 * once the backend persists them — no other change is needed.
 */
export const FOLKTALE_NARRATOR_MEDIA_PERSISTED = false;

/** The backend has no folktale audio upload endpoint (404 at time of audit). */
export const FOLKTALE_AUDIO_UPLOAD_AVAILABLE = false;

/** Backend permission identifiers. These match the naming convention used by
 *  the rest of the admin dashboard, so no change is needed when the backend
 *  eventually registers them. */
export const FOLKTALE_PERMISSIONS = {
  view: "view_folktale",
  create: "create_folktale",
  edit: "edit_folktale",
  delete: "delete_folktale",
  moderate: "moderate_folktale",
} as const;

// ---------------------------------------------------------------------------
// Filter vocabulary
// ---------------------------------------------------------------------------

export type FilterOption = {
  labelKey?: string;
  label: string;
  value: string;
  /** Optional helper copy shown in the create/edit form. */
  descriptionKey?: string;
  description?: string;
};

export const FOLKTALE_TYPE_OPTIONS: FilterOption[] = [
  { value: "", labelKey: "folktales.filters.allTypes", label: "All types" },
  {
    value: "trickster",
    labelKey: "folktales.types.trickster",
    label: "Trickster tale",
    descriptionKey: "folktales.types.tricksterDescription",
    description:
      "A clever character uses wit — often unfairly — to outsmart stronger opponents.",
  },
  {
    value: "origin_myth",
    labelKey: "folktales.types.originMyth",
    label: "Origin myth",
    descriptionKey: "folktales.types.originMythDescription",
    description:
      "Explains how something in the world began: a people, a place, a custom or a natural feature.",
  },
  {
    value: "animal_fable",
    labelKey: "folktales.types.animalFable",
    label: "Animal fable",
    descriptionKey: "folktales.types.animalFableDescription",
    description:
      "Animals speak and behave like people, usually to teach a clear lesson.",
  },
  {
    value: "moral_tale",
    labelKey: "folktales.types.moralTale",
    label: "Moral tale",
    descriptionKey: "folktales.types.moralTaleDescription",
    description:
      "A story built around a lesson about right and wrong, honesty or community values.",
  },
  {
    value: "legend",
    labelKey: "folktales.types.legend",
    label: "Legend",
    descriptionKey: "folktales.types.legendDescription",
    description:
      "A story about a real place or person, enlarged over time with extraordinary details.",
  },
  {
    value: "supernatural",
    labelKey: "folktales.types.supernatural",
    label: "Supernatural",
    descriptionKey: "folktales.types.supernaturalDescription",
    description:
      "Spirits, ancestors, magic or otherworldly beings play a central role.",
  },
  {
    value: "historical",
    labelKey: "folktales.types.historical",
    label: "Historical",
    descriptionKey: "folktales.types.historicalDescription",
    description:
      "Recalls a past event, migration, war or community memory in story form.",
  },
  {
    value: "adventure",
    labelKey: "folktales.types.adventure",
    label: "Adventure",
    descriptionKey: "folktales.types.adventureDescription",
    description:
      "A journey or quest full of obstacles, discoveries and bravery.",
  },
  {
    value: "comedy",
    labelKey: "folktales.types.comedy",
    label: "Comedy",
    descriptionKey: "folktales.types.comedyDescription",
    description:
      "A light story driven by humour, misunderstandings or playful exaggeration.",
  },
  {
    value: "romance",
    labelKey: "folktales.types.romance",
    label: "Romance",
    descriptionKey: "folktales.types.romanceDescription",
    description:
      "Love, courtship or devotion is the heart of the story.",
  },
  {
    value: "mystery",
    labelKey: "folktales.types.mystery",
    label: "Mystery",
    descriptionKey: "folktales.types.mysteryDescription",
    description:
      "A puzzle, disappearance or hidden truth must be uncovered.",
  },
  {
    value: "tragedy",
    labelKey: "folktales.types.tragedy",
    label: "Tragedy",
    descriptionKey: "folktales.types.tragedyDescription",
    description:
      "A serious story with loss, sacrifice or a painful ending.",
  },
  {
    value: "fairy_tale",
    labelKey: "folktales.types.fairyTale",
    label: "Fairy tale",
    descriptionKey: "folktales.types.fairyTaleDescription",
    description:
      "Magical helpers, enchantments and a clear good-versus-evil arc.",
  },
  {
    value: "other",
    labelKey: "folktales.types.other",
    label: "Other",
    descriptionKey: "folktales.types.otherDescription",
    description:
      "A tale that does not fit the categories above. Use the summary to explain its shape.",
  },
];

export function folktaleTypeOption(
  value: string | null | undefined,
): FilterOption | undefined {
  return FOLKTALE_TYPE_OPTIONS.find((option) => option.value === (value ?? ""));
}

/** Only the values the list endpoint accepts as a `status` filter. */
export const FOLKTALE_STATUS_OPTIONS: FilterOption[] = [
  { value: "", labelKey: "common.all", label: "All statuses" },
  {
    value: "draft",
    labelKey: "folktales.statuses.draft",
    label: "Draft",
  },
  {
    value: "pending",
    labelKey: "folktales.statuses.pending",
    label: "Pending review",
  },
  {
    value: "approved",
    labelKey: "folktales.statuses.approved",
    label: "Approved",
  },
  {
    value: "rejected",
    labelKey: "folktales.statuses.rejected",
    label: "Rejected",
  },
  {
    value: "archived",
    labelKey: "folktales.statuses.archived",
    label: "Archived",
  },
];

/**
 * Legacy `submitted` records behave exactly like `pending` in the workflow.
 * Every UI decision goes through this helper so the raw value never leaks.
 */
export function normalizeFolktaleStatus(status: string): FolktaleStatus {
  return status === "submitted" ? "pending" : (status as FolktaleStatus);
}

/** Approved and archived folktales are read-only for nested content. */
export function isFolktaleContentLocked(status: string): boolean {
  const normalized = normalizeFolktaleStatus(status);
  return normalized === "approved" || normalized === "archived";
}

/** The backend can submit from draft and rejected, and resubmit a rejected one. */
export function canSubmitFolktale(status: string): boolean {
  const normalized = normalizeFolktaleStatus(status);
  return normalized === "draft" || normalized === "rejected";
}

export const FOLKTALE_CHARACTER_ROLE_OPTIONS: FilterOption[] =
  FOLKTALE_CHARACTER_ROLES.map((role) => ({
    value: role,
    labelKey: `folktales.roles.${role}`,
    label:
      role === "protagonist"
        ? "Protagonist"
        : role === "antagonist"
          ? "Antagonist"
          : role === "supporting"
            ? "Supporting character"
            : role === "minor"
              ? "Minor character"
              : "Other",
  }));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export const FOLKTALES_LIST_PATH = "/guonopedia/folktales";
export const FOLKTALES_ADD_PATH = `${FOLKTALES_LIST_PATH}/add`;

export function folktaleDetailHref(id: string): string {
  return `${FOLKTALES_LIST_PATH}/${id}`;
}

export function folktaleEditHref(id: string): string {
  return `${FOLKTALES_LIST_PATH}/${id}/edit`;
}

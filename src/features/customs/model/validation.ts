// Client-side validation for the Customs & Traditions create/edit flows.
// Returns i18n KEYS; callers translate at display/toast time via
// t(key, CUSTOM_VALIDATION_EN[key] ?? key).
//
// Every rule mirrors a constraint verified against POST /customs and the
// section/entry sub-resources. The client catches problems before the
// round-trip so the admin never sees a bare 400.

import {
  CUSTOM_CATEGORIES,
  CUSTOM_ENTRY_CONTENT_MIN,
  CUSTOM_ENTRY_TITLE_MIN,
  CUSTOM_SECTION_TITLE_MIN,
  CUSTOM_SHORT_DESCRIPTION_MIN,
  CUSTOM_TITLE_MIN,
  type CustomCategory,
} from "./constants";

export const CUSTOM_VALIDATION_EN: Record<string, string> = {
  "customs.validation.titleRequired": "Title is required",
  "customs.validation.titleMin": "Title must be at least 2 characters",
  "customs.validation.categoryRequired": "Select a category",
  "customs.validation.shortDescriptionRequired": "A short description is required",
  "customs.validation.shortDescriptionMin":
    "Short description must be at least 10 characters",
  "customs.validation.sectionRequired": "Add at least one section",
  "customs.validation.sectionTitleRequired": "A section title is required",
  "customs.validation.sectionTitleMin":
    "A section title must be at least 2 characters",
  "customs.validation.entryTitleRequired": "An entry title is required",
  "customs.validation.entryTitleMin":
    "An entry title must be at least 2 characters",
  "customs.validation.entryContentRequired": "Entry content is required",
  "customs.validation.entryContentMin":
    "Entry content must be at least 10 characters",
  "customs.validation.reasonRequired": "A reason is required",
  "customs.validation.videoUrlInvalid":
    "Video links must be full web addresses (https://…)",
  "customs.validation.imageUploadFailed": "Failed to upload image",
  "customs.validation.invalidImage": "Please select an image file",
  "customs.validation.fileTooLarge": "Images must be 3 MB or smaller",
  "customs.validation.duplicateTitle":
    "A custom with this title already exists",
};

export type CustomCoreInput = {
  title?: string;
  category?: string;
  shortDescription?: string;
  videoUrls?: string[];
};

export type CustomCoreErrors = Partial<Record<keyof CustomCoreInput, string>>;

function isCategory(value: string | undefined): value is CustomCategory {
  return !!value && (CUSTOM_CATEGORIES as readonly string[]).includes(value);
}

export function validateCustomCore(data: CustomCoreInput): CustomCoreErrors {
  const errors: CustomCoreErrors = {};

  if (!data.title?.trim()) errors.title = "customs.validation.titleRequired";
  else if (data.title.trim().length < CUSTOM_TITLE_MIN)
    errors.title = "customs.validation.titleMin";

  if (!isCategory(data.category))
    errors.category = "customs.validation.categoryRequired";

  if (!data.shortDescription?.trim())
    errors.shortDescription = "customs.validation.shortDescriptionRequired";
  else if (data.shortDescription.trim().length < CUSTOM_SHORT_DESCRIPTION_MIN)
    errors.shortDescription = "customs.validation.shortDescriptionMin";

  return errors;
}

export function validateReason(reason: string | undefined): string | null {
  return reason?.trim() ? null : "customs.validation.reasonRequired";
}

export function validateSectionTitle(title: string): string | null {
  const value = title.trim();
  if (!value) return "customs.validation.sectionTitleRequired";
  if (value.length < CUSTOM_SECTION_TITLE_MIN)
    return "customs.validation.sectionTitleMin";
  return null;
}

export function validateEntry(
  title: string,
  content: string,
): string | null {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  if (!trimmedTitle) return "customs.validation.entryTitleRequired";
  if (trimmedTitle.length < CUSTOM_ENTRY_TITLE_MIN)
    return "customs.validation.entryTitleMin";
  if (!trimmedContent) return "customs.validation.entryContentRequired";
  if (trimmedContent.length < CUSTOM_ENTRY_CONTENT_MIN)
    return "customs.validation.entryContentMin";
  return null;
}

/** Blank is valid — the payload builder omits the entry. */
export function isValidVideoUrl(url: string): boolean {
  const value = url.trim();
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateVideoUrls(urls: string[]): string | null {
  return urls.some((url) => !isValidVideoUrl(url))
    ? "customs.validation.videoUrlInvalid"
    : null;
}

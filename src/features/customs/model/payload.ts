// Draft shapes and payload mapping for the Customs & Traditions forms.
//
// The create and update payloads are built from explicit whitelists so no
// form-only field (local keys, empty rows, `status`) can ever reach the API.
// Optional strings are omitted on create; on update they are sent when
// changed — including an empty string, so an admin can clear a field.

import type { CustomCategory } from "./constants";
import type {
  CustomCreateInput,
  CustomDetail,
  CustomEntry,
  CustomEntryInput,
  CustomEntryUpdateInput,
  CustomSection,
  CustomSectionCreateInput,
  CustomSectionUpdateInput,
  CustomUpdateInput,
} from "./types";

/** Form-friendly tri-state boolean. */
export type BooleanDraft = "" | "true" | "false";

export type CustomCoreDraft = {
  title: string;
  localTitle: string;
  category: string;
  subCategory: string;
  shortDescription: string;
  introDescription: string;
  region: string;
  season: string;
  period: string;
  historicalOrigin: string;
  isStillPracticed: BooleanDraft;
  modernAdaptation: BooleanDraft;
  tags: string[];
  coverImage: string;
  images: string[];
  videoUrls: string[];
};

export type CustomEntryDraft = {
  /** Client-local React key; never sent to the API. */
  key: string;
  title: string;
  content: string;
  photos: string[];
};

export type CustomSectionDraft = {
  key: string;
  title: string;
  overview: string;
  entries: CustomEntryDraft[];
};

export type SectionFields = { title: string; overview: string };
export type EntryFields = { title: string; content: string; photos: string[] };

let draftSeed = 0;

function nextDraftKey(prefix: string): string {
  draftSeed += 1;
  const randomPart =
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const timestamp = Date.now().toString(36);
  return `${prefix}-${timestamp}-${draftSeed}-${randomPart}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
}

export function emptyEntryDraft(): CustomEntryDraft {
  return { key: nextDraftKey("entry"), title: "", content: "", photos: [] };
}

export function emptySectionDraft(): CustomSectionDraft {
  return { key: nextDraftKey("section"), title: "", overview: "", entries: [] };
}

export function emptyCoreDraft(): CustomCoreDraft {
  return {
    title: "",
    localTitle: "",
    category: "",
    subCategory: "",
    shortDescription: "",
    introDescription: "",
    region: "",
    season: "",
    period: "",
    historicalOrigin: "",
    isStillPracticed: "",
    modernAdaptation: "",
    tags: [],
    coverImage: "",
    images: [],
    videoUrls: [],
  };
}

function booleanToDraft(value: boolean | null | undefined): BooleanDraft {
  if (value === true) return "true";
  if (value === false) return "false";
  return "";
}

function draftToCreateBoolean(value: BooleanDraft): boolean | undefined {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

function draftToUpdateBoolean(value: BooleanDraft): boolean | null {
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

export function coreDraftFromDetail(detail: CustomDetail): CustomCoreDraft {
  return {
    title: detail.title ?? "",
    localTitle: detail.localTitle ?? "",
    category: detail.category ?? "",
    subCategory: detail.subCategory ?? "",
    shortDescription: detail.shortDescription ?? "",
    introDescription: detail.introDescription ?? "",
    region: detail.region ?? "",
    season: detail.season ?? "",
    period: detail.period ?? "",
    historicalOrigin: detail.historicalOrigin ?? "",
    isStillPracticed: booleanToDraft(detail.isStillPracticed),
    modernAdaptation: booleanToDraft(detail.modernAdaptation),
    tags: detail.tags ?? [],
    coverImage: detail.coverImage ?? "",
    images: detail.images ?? [],
    videoUrls: detail.videoUrls ?? [],
  };
}

export function sectionFieldsFrom(section: CustomSection): SectionFields {
  return { title: section.title ?? "", overview: section.overview ?? "" };
}

export function entryFieldsFrom(entry: CustomEntry): EntryFields {
  return {
    title: entry.title ?? "",
    content: entry.content ?? "",
    photos: entry.photos ?? [],
  };
}

function cleanOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeList(values: string[]): string[] {
  return values.map((value) => value.trim()).filter(Boolean);
}

function sameList(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

export function buildCustomCreatePayload(
  core: CustomCoreDraft,
  sections: CustomSectionDraft[],
): CustomCreateInput {
  const payload: CustomCreateInput = {
    title: core.title.trim(),
    category: core.category as CustomCategory,
    shortDescription: core.shortDescription.trim(),
    sections: sections
      .filter((section) => section.title.trim())
      .map((section) => {
        const overview = cleanOptional(section.overview);
        return {
          title: section.title.trim(),
          ...(overview !== undefined ? { overview } : {}),
          entries: section.entries
            .filter((entry) => entry.title.trim() || entry.content.trim())
            .map((entry) => {
              const photos = normalizeList(entry.photos);
              return {
                title: entry.title.trim(),
                content: entry.content.trim(),
                ...(photos.length > 0 ? { photos } : {}),
              };
            }),
        };
      }),
  };

  const localTitle = cleanOptional(core.localTitle);
  if (localTitle !== undefined) payload.localTitle = localTitle;
  const subCategory = cleanOptional(core.subCategory);
  if (subCategory !== undefined) payload.subCategory = subCategory;
  const introDescription = cleanOptional(core.introDescription);
  if (introDescription !== undefined) payload.introDescription = introDescription;
  const region = cleanOptional(core.region);
  if (region !== undefined) payload.region = region;
  const season = cleanOptional(core.season);
  if (season !== undefined) payload.season = season;
  const period = cleanOptional(core.period);
  if (period !== undefined) payload.period = period;
  const historicalOrigin = cleanOptional(core.historicalOrigin);
  if (historicalOrigin !== undefined) payload.historicalOrigin = historicalOrigin;
  const coverImage = cleanOptional(core.coverImage);
  if (coverImage !== undefined) payload.coverImage = coverImage;

  const tags = normalizeList(core.tags);
  if (tags.length > 0) payload.tags = tags;
  const images = normalizeList(core.images);
  if (images.length > 0) payload.images = images;
  const videoUrls = normalizeList(core.videoUrls);
  if (videoUrls.length > 0) payload.videoUrls = videoUrls;

  const isStillPracticed = draftToCreateBoolean(core.isStillPracticed);
  if (isStillPracticed !== undefined) payload.isStillPracticed = isStillPracticed;
  const modernAdaptation = draftToCreateBoolean(core.modernAdaptation);
  if (modernAdaptation !== undefined) payload.modernAdaptation = modernAdaptation;

  return payload;
}

/**
 * PATCH payload for the core fields. Only changed keys are emitted so a save
 * can never clobber section/entry edits made in the same session.
 */
export function buildCustomUpdatePayload(
  initial: CustomCoreDraft,
  draft: CustomCoreDraft,
): CustomUpdateInput {
  const payload: CustomUpdateInput = {};

  if (draft.title.trim() !== initial.title.trim()) payload.title = draft.title.trim();
  if (draft.category !== initial.category) {
    payload.category = draft.category as CustomCategory;
  }
  if (draft.shortDescription.trim() !== initial.shortDescription.trim()) {
    payload.shortDescription = draft.shortDescription.trim();
  }

  // Optional strings: send the trimmed value (including "") when it changed,
  // so clearing a field is a real update rather than a silent no-op.
  if (draft.localTitle.trim() !== initial.localTitle.trim()) {
    payload.localTitle = draft.localTitle.trim();
  }
  if (draft.subCategory.trim() !== initial.subCategory.trim()) {
    payload.subCategory = draft.subCategory.trim();
  }
  if (draft.introDescription.trim() !== initial.introDescription.trim()) {
    payload.introDescription = draft.introDescription.trim();
  }
  if (draft.region.trim() !== initial.region.trim()) payload.region = draft.region.trim();
  if (draft.season.trim() !== initial.season.trim()) payload.season = draft.season.trim();
  if (draft.period.trim() !== initial.period.trim()) payload.period = draft.period.trim();
  if (draft.historicalOrigin.trim() !== initial.historicalOrigin.trim()) {
    payload.historicalOrigin = draft.historicalOrigin.trim();
  }
  if (draft.coverImage.trim() !== initial.coverImage.trim()) {
    payload.coverImage = draft.coverImage.trim();
  }

  const tags = normalizeList(draft.tags);
  if (!sameList(tags, normalizeList(initial.tags))) payload.tags = tags;
  const images = normalizeList(draft.images);
  if (!sameList(images, normalizeList(initial.images))) payload.images = images;
  const videoUrls = normalizeList(draft.videoUrls);
  if (!sameList(videoUrls, normalizeList(initial.videoUrls))) {
    payload.videoUrls = videoUrls;
  }

  if (draft.isStillPracticed !== initial.isStillPracticed) {
    payload.isStillPracticed = draftToUpdateBoolean(draft.isStillPracticed);
  }
  if (draft.modernAdaptation !== initial.modernAdaptation) {
    payload.modernAdaptation = draftToUpdateBoolean(draft.modernAdaptation);
  }

  return payload;
}

export function buildSectionCreatePayload(
  fields: SectionFields,
): CustomSectionCreateInput {
  const overview = cleanOptional(fields.overview);
  return {
    title: fields.title.trim(),
    ...(overview !== undefined ? { overview } : {}),
  };
}

export function buildSectionUpdatePayload(
  initial: SectionFields,
  fields: SectionFields,
): CustomSectionUpdateInput {
  const payload: CustomSectionUpdateInput = {};
  if (fields.title.trim() !== initial.title.trim()) payload.title = fields.title.trim();
  if (fields.overview.trim() !== initial.overview.trim()) {
    payload.overview = fields.overview.trim();
  }
  return payload;
}

export function buildEntryCreatePayload(fields: EntryFields): CustomEntryInput {
  const photos = normalizeList(fields.photos);
  return {
    title: fields.title.trim(),
    content: fields.content.trim(),
    ...(photos.length > 0 ? { photos } : {}),
  };
}

export function buildEntryUpdatePayload(
  initial: EntryFields,
  fields: EntryFields,
): CustomEntryUpdateInput {
  const payload: CustomEntryUpdateInput = {};
  if (fields.title.trim() !== initial.title.trim()) payload.title = fields.title.trim();
  if (fields.content.trim() !== initial.content.trim()) {
    payload.content = fields.content.trim();
  }
  const photos = normalizeList(fields.photos);
  if (!sameList(photos, normalizeList(initial.photos))) payload.photos = photos;
  return payload;
}

export function hasPayloadKeys(payload: object): boolean {
  return Object.keys(payload).length > 0;
}

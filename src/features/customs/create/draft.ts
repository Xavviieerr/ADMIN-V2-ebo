import {
  emptySectionDraft,
  type BooleanDraft,
  type CustomCoreDraft,
  type CustomEntryDraft,
  type CustomSectionDraft,
} from "../model/payload";

export const CUSTOM_DRAFT_MODULE = "customs";

export type CustomDraftData = {
  core: CustomCoreDraft;
  sections: CustomSectionDraft[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringOr(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function booleanDraft(value: unknown): BooleanDraft {
  if (value === "true" || value === true) return "true";
  if (value === "false" || value === false) return "false";
  return "";
}

function uniqueKey(
  value: unknown,
  prefix: string,
  index: number,
  used: Set<string>,
): string {
  let key =
    typeof value === "string" && value.trim()
      ? value.trim()
      : `${prefix}-${index + 1}`;
  if (used.has(key)) {
    let suffix = index + 1;
    while (used.has(`${key}-${suffix}`)) suffix += 1;
    key = `${key}-${suffix}`;
  }
  used.add(key);
  return key;
}

function normalizeCore(raw: Record<string, unknown>): CustomCoreDraft {
  return {
    title: stringOr(raw.title),
    localTitle: stringOr(raw.localTitle),
    category: stringOr(raw.category),
    subCategory: stringOr(raw.subCategory),
    shortDescription: stringOr(raw.shortDescription),
    introDescription: stringOr(raw.introDescription),
    region: stringOr(raw.region),
    season: stringOr(raw.season),
    period: stringOr(raw.period),
    historicalOrigin: stringOr(raw.historicalOrigin),
    isStillPracticed: booleanDraft(raw.isStillPracticed),
    modernAdaptation: booleanDraft(raw.modernAdaptation),
    tags: stringList(raw.tags),
    coverImage: stringOr(raw.coverImage),
    images: stringList(raw.images),
    videoUrls: stringList(raw.videoUrls),
  };
}

function normalizeEntries(
  raw: unknown,
  usedEntries: Set<string>,
): CustomEntryDraft[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .map((row, index) => ({
      key: uniqueKey(row.key, "entry-recovered", index, usedEntries),
      title: stringOr(row.title),
      content: stringOr(row.content),
      photos: stringList(row.photos),
    }));
}

function normalizeSections(raw: unknown): CustomSectionDraft[] {
  if (!Array.isArray(raw)) return [emptySectionDraft()];
  const usedSections = new Set<string>();
  const usedEntries = new Set<string>();
  return raw.filter(isRecord).map((row, index) => ({
    key: uniqueKey(row.key, "section-recovered", index, usedSections),
    title: stringOr(row.title),
    overview: stringOr(row.overview),
    entries: normalizeEntries(row.entries, usedEntries),
  }));
}

export function normalizeCustomDraft(raw: unknown): CustomDraftData | null {
  if (!isRecord(raw)) return null;
  return {
    core: normalizeCore(isRecord(raw.core) ? raw.core : {}),
    sections: normalizeSections(raw.sections),
  };
}

function coreHasContent(core: CustomCoreDraft): boolean {
  const strings: string[] = [
    core.title,
    core.localTitle,
    core.category,
    core.subCategory,
    core.shortDescription,
    core.introDescription,
    core.region,
    core.season,
    core.period,
    core.historicalOrigin,
    core.isStillPracticed,
    core.modernAdaptation,
    core.coverImage,
  ];
  if (strings.some((value) => value.trim() !== "")) return true;
  return (
    core.tags.some((value) => value.trim() !== "") ||
    core.images.some((value) => value.trim() !== "") ||
    core.videoUrls.some((value) => value.trim() !== "")
  );
}

function entryHasContent(entry: CustomEntryDraft): boolean {
  return (
    entry.title.trim() !== "" ||
    entry.content.trim() !== "" ||
    entry.photos.some((photo) => photo.trim() !== "")
  );
}

function sectionHasContent(section: CustomSectionDraft): boolean {
  return (
    section.title.trim() !== "" ||
    section.overview.trim() !== "" ||
    section.entries.some(entryHasContent)
  );
}

export function isCustomDraftEmpty(draft: CustomDraftData): boolean {
  if (coreHasContent(draft.core)) return false;
  return !draft.sections.some(sectionHasContent);
}

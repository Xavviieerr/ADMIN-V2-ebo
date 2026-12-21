import {
  FOLKTALE_CHARACTER_ROLES,
  FOLKTALE_TYPES,
  type FolktaleCharacterRole,
} from "../model/constants";
import {
  emptyCoreDraft,
  type CharacterDraft,
  type FolktaleCoreDraft,
  type GlossaryDraft,
  type IllustrationDraft,
} from "../model/payload";

export const FOLKTALE_DRAFT_MODULE = "folktales";

export type FolktaleDraftData = {
  core: FolktaleCoreDraft;
  illustrations: IllustrationDraft[];
  characters: CharacterDraft[];
  glossary: GlossaryDraft[];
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

function normalizeType(value: unknown): string {
  return typeof value === "string" &&
    (FOLKTALE_TYPES as readonly string[]).includes(value)
    ? value
    : "";
}

function normalizeRole(value: unknown): string {
  return typeof value === "string" &&
    (FOLKTALE_CHARACTER_ROLES as readonly string[]).includes(value)
    ? (value as FolktaleCharacterRole)
    : "";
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
      : `${prefix}-recovered-${index + 1}`;
  if (used.has(key)) {
    let suffix = index + 1;
    while (used.has(`${key}-${suffix}`)) suffix += 1;
    key = `${key}-${suffix}`;
  }
  used.add(key);
  return key;
}

function normalizeCore(raw: Record<string, unknown>): FolktaleCoreDraft {
  const base = emptyCoreDraft();
  return {
    ...base,
    title: stringOr(raw.title),
    localTitle: stringOr(raw.localTitle),
    summary: stringOr(raw.summary),
    type: normalizeType(raw.type),
    moral: stringOr(raw.moral),
    region: stringOr(raw.region),
    tags: stringList(raw.tags),
    body: stringOr(raw.body),
    sourceNote: stringOr(raw.sourceNote),
    collectedYear: stringOr(raw.collectedYear),
    coverImage: stringOr(raw.coverImage),
    audioUrl: stringOr(raw.audioUrl),
    audioDurationSeconds: stringOr(raw.audioDurationSeconds),
    narratorName: stringOr(raw.narratorName),
    narratorBio: stringOr(raw.narratorBio),
    narratorImage: stringOr(raw.narratorImage),
    storytellerName: stringOr(raw.storytellerName),
    storytellerBio: stringOr(raw.storytellerBio),
  };
}

function normalizeIllustrations(raw: unknown): IllustrationDraft[] {
  if (!Array.isArray(raw)) return [];
  const used = new Set<string>();
  return raw.filter(isRecord).map((row, index) => {
    const key = uniqueKey(row.key, "illustration", index, used);
    const anchorKey = stringOr(row.anchorKey).trim() || key;
    return {
      key,
      anchorKey,
      imageUrl: stringOr(row.imageUrl),
      altText: stringOr(row.altText),
      caption: stringOr(row.caption),
      illustrator: stringOr(row.illustrator),
    };
  });
}

function normalizeCharacters(raw: unknown): CharacterDraft[] {
  if (!Array.isArray(raw)) return [];
  const used = new Set<string>();
  return raw.filter(isRecord).map((row, index) => ({
    key: uniqueKey(row.key, "character", index, used),
    name: stringOr(row.name),
    localName: stringOr(row.localName),
    role: normalizeRole(row.role),
    description: stringOr(row.description),
    image: stringOr(row.image),
  }));
}

function normalizeGlossary(raw: unknown): GlossaryDraft[] {
  if (!Array.isArray(raw)) return [];
  const used = new Set<string>();
  return raw.filter(isRecord).map((row, index) => ({
    key: uniqueKey(row.key, "glossary", index, used),
    term: stringOr(row.term),
    pronunciation: stringOr(row.pronunciation),
    linkedWordId: stringOr(row.linkedWordId),
    linkedWordLabel: stringOr(row.linkedWordLabel),
  }));
}

export function normalizeFolktaleDraft(raw: unknown): FolktaleDraftData | null {
  if (!isRecord(raw)) return null;
  const coreRaw = isRecord(raw.core) ? raw.core : {};
  return {
    core: normalizeCore(coreRaw),
    illustrations: normalizeIllustrations(raw.illustrations),
    characters: normalizeCharacters(raw.characters),
    glossary: normalizeGlossary(raw.glossary),
  };
}

function coreHasContent(core: FolktaleCoreDraft): boolean {
  return Object.values(core).some((value) =>
    Array.isArray(value)
      ? value.some((item) => typeof item === "string" && item.trim() !== "")
      : typeof value === "string" && value.trim() !== "",
  );
}

export function isFolktaleDraftEmpty(draft: FolktaleDraftData): boolean {
  if (coreHasContent(draft.core)) return false;

  const hasIllustration = draft.illustrations.some(
    (item) =>
      item.imageUrl.trim() !== "" ||
      item.altText.trim() !== "" ||
      item.caption.trim() !== "" ||
      item.illustrator.trim() !== "" ||
      (item.anchorKey.trim() !== "" && item.anchorKey !== item.key),
  );
  if (hasIllustration) return false;

  const hasCharacter = draft.characters.some(
    (item) =>
      item.name.trim() !== "" ||
      item.localName.trim() !== "" ||
      item.role.trim() !== "" ||
      item.description.trim() !== "" ||
      item.image.trim() !== "",
  );
  if (hasCharacter) return false;

  const hasGlossary = draft.glossary.some(
    (item) =>
      item.term.trim() !== "" ||
      item.pronunciation.trim() !== "" ||
      item.linkedWordId.trim() !== "",
  );
  return !hasGlossary;
}

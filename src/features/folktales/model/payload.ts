// Draft shapes and payload mapping for the Folktales forms.
//
// Create and update payloads are built from explicit whitelists so no
// form-only field (React keys, empty rows, `status`, counters) can reach the
// API. Optional strings are omitted on create; on update they are sent when
// changed — including an empty string, so an admin can clear a field.
//
// The backend currently drops `narratorBio` and `narratorImage`. Both remain
// first-class draft fields; `FOLKTALE_NARRATOR_MEDIA_PERSISTED` decides whether
// they are included in a payload. Flip that constant once the backend stores
// them.

import {
  FOLKTALE_NARRATOR_MEDIA_PERSISTED,
  type FolktaleCharacterRole,
  type FolktaleType,
} from "./constants";
import type {
  FolktaleCharacter,
  FolktaleCharacterInput,
  FolktaleCharacterUpdateInput,
  FolktaleCreateInput,
  FolktaleDetail,
  FolktaleGlossaryInput,
  FolktaleGlossaryTerm,
  FolktaleGlossaryUpdateInput,
  FolktaleIllustration,
  FolktaleIllustrationInput,
  FolktaleIllustrationUpdateInput,
  FolktaleUpdateInput,
} from "./types";
import { isFolktaleUuid } from "./validation";

export type FolktaleCoreDraft = {
  title: string;
  localTitle: string;
  summary: string;
  type: string;
  moral: string;
  region: string;
  tags: string[];
  body: string;
  sourceNote: string;
  collectedYear: string;
  coverImage: string;
  audioUrl: string;
  audioDurationSeconds: string;
  narratorName: string;
  narratorBio: string;
  narratorImage: string;
  storytellerName: string;
  storytellerBio: string;
};

export type IllustrationDraft = {
  /** Client-local React key; never sent to the API. */
  key: string;
  anchorKey: string;
  imageUrl: string;
  altText: string;
  caption: string;
  illustrator: string;
};

export type CharacterDraft = {
  key: string;
  name: string;
  localName: string;
  role: string;
  description: string;
  image: string;
};

export type GlossaryDraft = {
  key: string;
  term: string;
  pronunciation: string;
  /** UUID of the linked dictionary word sent as `linkedWordId`. */
  linkedWordId: string;
  /** Display label for the linked word; never sent to the API. */
  linkedWordLabel: string;
};

export type IllustrationFields = Omit<IllustrationDraft, "key">;
export type CharacterFields = Omit<CharacterDraft, "key">;
export type GlossaryFields = Omit<GlossaryDraft, "key">;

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

export function emptyIllustrationDraft(): IllustrationDraft {
  const key = nextDraftKey("illustration");
  return {
    key,
    // The draft key is already a unique, pattern-safe anchor. Generating it
    // here means the admin never has to type marker syntax by hand.
    anchorKey: key,
    imageUrl: "",
    altText: "",
    caption: "",
    illustrator: "",
  };
}

export function emptyCharacterDraft(): CharacterDraft {
  return {
    key: nextDraftKey("character"),
    name: "",
    localName: "",
    role: "",
    description: "",
    image: "",
  };
}

export function emptyGlossaryDraft(): GlossaryDraft {
  return {
    key: nextDraftKey("glossary"),
    term: "",
    pronunciation: "",
    linkedWordId: "",
    linkedWordLabel: "",
  };
}

export function emptyCoreDraft(): FolktaleCoreDraft {
  return {
    title: "",
    localTitle: "",
    summary: "",
    type: "",
    moral: "",
    region: "",
    tags: [],
    body: "",
    sourceNote: "",
    collectedYear: "",
    coverImage: "",
    audioUrl: "",
    audioDurationSeconds: "",
    narratorName: "",
    narratorBio: "",
    narratorImage: "",
    storytellerName: "",
    storytellerBio: "",
  };
}

export function coreDraftFromDetail(detail: FolktaleDetail): FolktaleCoreDraft {
  return {
    title: detail.title ?? "",
    localTitle: detail.localTitle ?? "",
    summary: detail.summary ?? "",
    type: detail.type ?? "",
    moral: detail.moral ?? "",
    region: detail.region ?? "",
    tags: detail.tags ?? [],
    body: detail.body ?? "",
    sourceNote: detail.sourceNote ?? "",
    collectedYear: detail.collectedYear ?? "",
    coverImage: detail.coverImage ?? "",
    audioUrl: detail.audioUrl ?? "",
    audioDurationSeconds:
      detail.audioDurationSeconds === null ||
      detail.audioDurationSeconds === undefined
        ? ""
        : String(detail.audioDurationSeconds),
    narratorName: detail.narratorName ?? "",
    narratorBio: detail.narratorBio ?? "",
    narratorImage: detail.narratorImage ?? "",
    storytellerName: detail.storytellerName ?? "",
    storytellerBio: detail.storytellerBio ?? "",
  };
}

export function illustrationFieldsFrom(
  illustration: FolktaleIllustration,
): IllustrationFields {
  return {
    anchorKey: illustration.anchorKey ?? "",
    imageUrl: illustration.imageUrl ?? "",
    altText: illustration.altText ?? "",
    caption: illustration.caption ?? "",
    illustrator: illustration.illustrator ?? "",
  };
}

/** Existing illustration (with an API id) in the create-wizard draft shape. */
export function illustrationDraftFrom(
  illustration: FolktaleIllustration,
): IllustrationDraft {
  return { key: illustration.id, ...illustrationFieldsFrom(illustration) };
}

export function characterFieldsFrom(character: FolktaleCharacter): CharacterFields {
  return {
    name: character.name ?? "",
    localName: character.localName ?? "",
    role: character.role ?? "",
    description: character.description ?? "",
    image: character.image ?? "",
  };
}

export function glossaryFieldsFrom(
  term: FolktaleGlossaryTerm,
): GlossaryFields {
  const linkedWordId = (term.linkedWordId ?? "").trim();
  const definition = (term.definition ?? "").trim();
  const validLink = isFolktaleUuid(linkedWordId);
  return {
    term: term.term ?? "",
    pronunciation: term.pronunciation ?? "",
    linkedWordId: validLink ? linkedWordId : "",
    linkedWordLabel: definition || (validLink ? "" : linkedWordId),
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

function durationToCreate(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : undefined;
}

function durationToUpdate(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : null;
}

function narratorMedia<T extends Record<string, unknown>>(
  payload: T,
  core: FolktaleCoreDraft,
): T {
  if (!FOLKTALE_NARRATOR_MEDIA_PERSISTED) return payload;
  const bio = cleanOptional(core.narratorBio);
  const image = cleanOptional(core.narratorImage);
  return {
    ...payload,
    ...(bio !== undefined ? { narratorBio: bio } : {}),
    ...(image !== undefined ? { narratorImage: image } : {}),
  };
}

export function buildIllustrationCreatePayload(
  fields: IllustrationFields,
  order?: number,
): FolktaleIllustrationInput {
  const anchorKey = cleanOptional(fields.anchorKey);
  const altText = cleanOptional(fields.altText);
  const caption = cleanOptional(fields.caption);
  const illustrator = cleanOptional(fields.illustrator);
  return {
    imageUrl: fields.imageUrl.trim(),
    ...(anchorKey !== undefined ? { anchorKey } : {}),
    ...(altText !== undefined ? { altText } : {}),
    ...(caption !== undefined ? { caption } : {}),
    ...(illustrator !== undefined ? { illustrator } : {}),
    ...(order !== undefined ? { order } : {}),
  };
}

export function buildIllustrationUpdatePayload(
  initial: IllustrationFields,
  fields: IllustrationFields,
): FolktaleIllustrationUpdateInput {
  const payload: FolktaleIllustrationUpdateInput = {};
  if (fields.imageUrl.trim() !== initial.imageUrl.trim()) {
    payload.imageUrl = fields.imageUrl.trim();
  }
  if (fields.anchorKey.trim() !== initial.anchorKey.trim()) {
    payload.anchorKey = fields.anchorKey.trim();
  }
  if (fields.altText.trim() !== initial.altText.trim()) {
    payload.altText = fields.altText.trim();
  }
  if (fields.caption.trim() !== initial.caption.trim()) {
    payload.caption = fields.caption.trim();
  }
  if (fields.illustrator.trim() !== initial.illustrator.trim()) {
    payload.illustrator = fields.illustrator.trim();
  }
  return payload;
}

export function buildCharacterCreatePayload(
  fields: CharacterFields,
  order?: number,
): FolktaleCharacterInput {
  const localName = cleanOptional(fields.localName);
  const description = cleanOptional(fields.description);
  const image = cleanOptional(fields.image);
  return {
    name: fields.name.trim(),
    role: fields.role as FolktaleCharacterRole,
    ...(localName !== undefined ? { localName } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(image !== undefined ? { image } : {}),
    ...(order !== undefined ? { order } : {}),
    translations: [],
  };
}

export function buildCharacterUpdatePayload(
  initial: CharacterFields,
  fields: CharacterFields,
): FolktaleCharacterUpdateInput {
  const payload: FolktaleCharacterUpdateInput = {};
  if (fields.name.trim() !== initial.name.trim()) payload.name = fields.name.trim();
  if (fields.role !== initial.role) payload.role = fields.role;
  if (fields.localName.trim() !== initial.localName.trim()) {
    payload.localName = fields.localName.trim();
  }
  if (fields.description.trim() !== initial.description.trim()) {
    payload.description = fields.description.trim();
  }
  if (fields.image.trim() !== initial.image.trim()) {
    payload.image = fields.image.trim();
  }
  return payload;
}

export function buildGlossaryCreatePayload(
  fields: GlossaryFields,
  order?: number,
): FolktaleGlossaryInput {
  return {
    term: fields.term.trim(),
    pronunciation: fields.pronunciation.trim(),
    linkedWordId: fields.linkedWordId.trim(),
    ...(order !== undefined ? { order } : {}),
  };
}

export function buildGlossaryUpdatePayload(
  initial: GlossaryFields,
  fields: GlossaryFields,
): FolktaleGlossaryUpdateInput {
  const payload: FolktaleGlossaryUpdateInput = {};
  if (fields.term.trim() !== initial.term.trim()) payload.term = fields.term.trim();
  if (fields.pronunciation.trim() !== initial.pronunciation.trim()) {
    payload.pronunciation = fields.pronunciation.trim();
  }
  if (fields.linkedWordId.trim() !== initial.linkedWordId.trim()) {
    payload.linkedWordId = fields.linkedWordId.trim();
  }
  return payload;
}

export function buildFolktaleCreatePayload(
  core: FolktaleCoreDraft,
  illustrations: IllustrationDraft[],
  characters: CharacterDraft[],
  glossary: GlossaryDraft[],
): FolktaleCreateInput {
  const payload: FolktaleCreateInput = {
    title: core.title.trim(),
    summary: core.summary.trim(),
    body: core.body.trim(),
    type: core.type as FolktaleType,
    tags: normalizeList(core.tags),
    illustrations: illustrations
      .filter((item) => item.imageUrl.trim())
      .map((item, index) =>
        buildIllustrationCreatePayload(item, index + 1),
      ),
    characters: characters
      .filter((item) => item.name.trim())
      .map((item, index) => buildCharacterCreatePayload(item, index + 1)),
    glossary: glossary
      .filter((item) => item.term.trim() && item.linkedWordId.trim())
      .map((item, index) => buildGlossaryCreatePayload(item, index + 1)),
  };

  const localTitle = cleanOptional(core.localTitle);
  if (localTitle !== undefined) payload.localTitle = localTitle;
  const moral = cleanOptional(core.moral);
  if (moral !== undefined) payload.moral = moral;
  const region = cleanOptional(core.region);
  if (region !== undefined) payload.region = region;
  const sourceNote = cleanOptional(core.sourceNote);
  if (sourceNote !== undefined) payload.sourceNote = sourceNote;
  const collectedYear = cleanOptional(core.collectedYear);
  if (collectedYear !== undefined) payload.collectedYear = collectedYear;
  const coverImage = cleanOptional(core.coverImage);
  if (coverImage !== undefined) payload.coverImage = coverImage;
  const audioUrl = cleanOptional(core.audioUrl);
  if (audioUrl !== undefined) payload.audioUrl = audioUrl;
  const audioDurationSeconds = durationToCreate(core.audioDurationSeconds);
  if (audioDurationSeconds !== undefined) {
    payload.audioDurationSeconds = audioDurationSeconds;
  }
  const storytellerName = cleanOptional(core.storytellerName);
  if (storytellerName !== undefined) payload.storytellerName = storytellerName;
  const storytellerBio = cleanOptional(core.storytellerBio);
  if (storytellerBio !== undefined) payload.storytellerBio = storytellerBio;
  const narratorName = cleanOptional(core.narratorName);
  if (narratorName !== undefined) payload.narratorName = narratorName;

  return narratorMedia(payload, core);
}

/**
 * PATCH payload for the core fields. Only changed keys are emitted so a save
 * can never clobber child edits made in the same session. Nested arrays are
 * intentionally absent: the backend rejects them on PATCH.
 */
export function buildFolktaleUpdatePayload(
  initial: FolktaleCoreDraft,
  draft: FolktaleCoreDraft,
): FolktaleUpdateInput {
  const payload: FolktaleUpdateInput = {};

  if (draft.title.trim() !== initial.title.trim()) payload.title = draft.title.trim();
  if (draft.summary.trim() !== initial.summary.trim()) {
    payload.summary = draft.summary.trim();
  }
  if (draft.body.trim() !== initial.body.trim()) payload.body = draft.body.trim();
  if (draft.type !== initial.type) payload.type = draft.type as FolktaleType;

  if (draft.localTitle.trim() !== initial.localTitle.trim()) {
    payload.localTitle = draft.localTitle.trim();
  }
  if (draft.moral.trim() !== initial.moral.trim()) {
    payload.moral = draft.moral.trim();
  }
  if (draft.region.trim() !== initial.region.trim()) {
    payload.region = draft.region.trim();
  }
  if (draft.sourceNote.trim() !== initial.sourceNote.trim()) {
    payload.sourceNote = draft.sourceNote.trim();
  }
  if (draft.collectedYear.trim() !== initial.collectedYear.trim()) {
    payload.collectedYear = draft.collectedYear.trim();
  }
  if (draft.coverImage.trim() !== initial.coverImage.trim()) {
    payload.coverImage = draft.coverImage.trim();
  }
  if (draft.audioUrl.trim() !== initial.audioUrl.trim()) {
    payload.audioUrl = draft.audioUrl.trim();
  }
  if (draft.audioDurationSeconds.trim() !== initial.audioDurationSeconds.trim()) {
    payload.audioDurationSeconds = durationToUpdate(draft.audioDurationSeconds);
  }
  if (draft.storytellerName.trim() !== initial.storytellerName.trim()) {
    payload.storytellerName = draft.storytellerName.trim();
  }
  if (draft.storytellerBio.trim() !== initial.storytellerBio.trim()) {
    payload.storytellerBio = draft.storytellerBio.trim();
  }
  if (draft.narratorName.trim() !== initial.narratorName.trim()) {
    payload.narratorName = draft.narratorName.trim();
  }

  const tags = normalizeList(draft.tags);
  if (!sameList(tags, normalizeList(initial.tags))) payload.tags = tags;

  return narratorMedia(payload, draft);
}

export function hasPayloadKeys(payload: object): boolean {
  return Object.keys(payload).length > 0;
}

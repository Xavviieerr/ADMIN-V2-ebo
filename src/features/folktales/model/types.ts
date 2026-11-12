// Single ownership area for Folktales domain/API types.
//
// Verified against the development API:
// - List rows carry only id, title, summary, type, readingTimeMinutes,
//   viewCount, status, submittedById, approvedAt and createdAt. They do NOT
//   carry localTitle, coverImage, updatedAt or region.
// - `GET /folktales/admin/{id}` returns the full record without incrementing
//   viewCount; the public `GET /folktales/{id}` does increment it and is never
//   used by this feature.
// - `narratorBio` and `narratorImage` are accepted by POST/PATCH but dropped
//   from every response today. They stay optional here so no type changes are
//   needed when the backend starts returning them.
// - POST /folktales accepts nested illustrations, characters and glossary in
//   one request.

import type {
  FolktaleCharacterRole,
  FolktaleStatus,
  FolktaleType,
} from "./constants";

export type { FolktaleCharacterRole, FolktaleStatus, FolktaleType };

export type FolktaleListItem = {
  id: string;
  title: string;
  summary: string;
  /** Nullable on legacy records. */
  type: string | null;
  readingTimeMinutes: number | null;
  viewCount: number;
  status: FolktaleStatus;
  submittedById: string | null;
  approvedAt: string | null;
  createdAt: string;
};

export type FolktaleIllustration = {
  id: string;
  anchorKey: string | null;
  imageUrl: string;
  altText: string | null;
  caption: string | null;
  illustrator: string | null;
  order: number;
  createdAt?: string;
  updatedAt?: string;
};

export type FolktaleCharacterTranslation = {
  language: string;
  name: string;
  description: string;
};

export type FolktaleCharacter = {
  id: string;
  name: string;
  localName: string | null;
  role: string;
  description: string | null;
  image: string | null;
  order: number;
  translations?: FolktaleCharacterTranslation[];
  createdAt?: string;
  updatedAt?: string;
};

export type FolktaleGlossaryTerm = {
  id: string;
  term: string;
  pronunciation: string | null;
  /**
   * The API documents this field as the term's definition despite its name.
   * Some responses may also expose a `definition` alias; both are optional so
   * old and new records render safely.
   */
  linkedWordId: string | null;
  definition?: string | null;
  order: number;
  createdAt?: string;
  updatedAt?: string;
};

export type FolktaleTranslation = {
  id?: string;
  language: string;
  title?: string | null;
  summary?: string | null;
  body?: string | null;
};

export type FolktaleDetail = FolktaleListItem & {
  localTitle: string | null;
  body: string;
  coverImage: string | null;
  moral: string | null;
  region: string | null;
  tags: string[];
  storytellerName: string | null;
  storytellerBio: string | null;
  sourceNote: string | null;
  collectedYear: string | null;
  audioUrl: string | null;
  audioDurationSeconds: number | null;
  narratorName: string | null;
  /** Accepted by the backend but currently dropped; optional by design. */
  narratorBio?: string | null;
  /** Accepted by the backend but currently dropped; optional by design. */
  narratorImage?: string | null;
  playCount: number;
  approvedById: string | null;
  rejectedById: string | null;
  rejectionReason: string | null;
  illustrations: FolktaleIllustration[];
  characters: FolktaleCharacter[];
  glossary: FolktaleGlossaryTerm[];
  translations: FolktaleTranslation[];
  rowVersion: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type FolktalesPage = {
  items: FolktaleListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

/** `byStatus` keys are status literals; values are counts. */
export type FolktalesStats = {
  byStatus: Record<string, number>;
  liveByType: Record<string, number>;
  totalViews: number;
  totalPlays: number;
  liveWithAudio: number;
};

export type FolktaleIllustrationInput = {
  anchorKey?: string;
  imageUrl: string;
  altText?: string;
  caption?: string;
  illustrator?: string;
  order?: number;
};

export type FolktaleIllustrationUpdateInput = Partial<FolktaleIllustrationInput>;

export type FolktaleCharacterInput = {
  name: string;
  localName?: string;
  role: FolktaleCharacterRole | string;
  description?: string;
  image?: string;
  order?: number;
  translations?: FolktaleCharacterTranslation[];
};

/** UpdateCharacterDto does not accept `translations`. */
export type FolktaleCharacterUpdateInput = Omit<
  Partial<FolktaleCharacterInput>,
  "translations"
>;

export type FolktaleGlossaryInput = {
  term: string;
  pronunciation: string;
  /**
   * UUID of the dictionary word this term explains. The API validates the
   * value as a UUID even though Swagger describes it as the definition.
   */
  linkedWordId: string;
  order?: number;
};

export type FolktaleGlossaryUpdateInput = Partial<FolktaleGlossaryInput>;

export type FolktaleCreateInput = {
  title: string;
  localTitle?: string;
  summary: string;
  body: string;
  coverImage?: string;
  type: FolktaleType;
  moral?: string;
  region?: string;
  tags?: string[];
  storytellerName?: string;
  storytellerBio?: string;
  sourceNote?: string;
  collectedYear?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  narratorName?: string;
  narratorBio?: string;
  narratorImage?: string;
  illustrations?: FolktaleIllustrationInput[];
  characters?: FolktaleCharacterInput[];
  glossary?: FolktaleGlossaryInput[];
};

/** PATCH /folktales/admin/{id}: partial and never sends nested arrays. */
export type FolktaleUpdateInput = Partial<
  Omit<
    FolktaleCreateInput,
    "illustrations" | "characters" | "glossary" | "audioDurationSeconds"
  >
> & {
  /** `null` clears a previously stored duration; omit to leave it alone. */
  audioDurationSeconds?: number | null;
};

export type FolktalesSearchParams = {
  page?: string;
  search?: string;
  type?: string;
  status?: string;
};

export type FolktalesToolbarFilters = {
  search: string;
  type: string;
  status: string;
};

export type FolktalesListQuery = FolktalesToolbarFilters & {
  page: number;
};

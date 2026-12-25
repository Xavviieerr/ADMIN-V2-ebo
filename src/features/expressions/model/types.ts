import type {
  ExpressionKind,
  ExpressionLanguage,
  ExpressionStatus,
  RelationType,
} from "./constants";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import type { ExpressionActorRef } from "./actors";

export type ExpressionThemeSummary = {
  id: string;
  slug: string;
  name?: string | null;
  description?: string | null;
  icon?: string | null;
  order?: number | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ExpressionTranslation = {
  id?: string;
  expressionId?: string;
  language: string;
  meaning?: string | null;
  literalTranslation?: string | null;
  answer?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type ExpressionWordTranslation = {
  id?: string;
  language?: string;
  gloss?: string | null;
  translation?: string | null;
  meaning?: string | null;
  createdAt?: string;
};

export type ExpressionWord = {
  id: string;
  expressionId?: string;
  position: number;
  word: string;
  pronunciation?: string | null;
  linkedWordId?: string | null;
  translations?: ExpressionWordTranslation[];
  createdAt?: string;
};

export type ExpressionExampleTranslation = {
  id?: string;
  language?: string;
  content?: string | null;
  translation?: string | null;
  createdAt?: string;
};

export type ExpressionExample = {
  id: string;
  expressionId?: string;
  type: string;
  content: string;
  order: number;
  translations?: ExpressionExampleTranslation[];
  createdAt?: string;
};

export type ExpressionRelation = {
  id: string;
  relatedExpressionId: string;
  relationType: RelationType | string;
  note?: string | null;
  /** Denormalised fields present on some responses. */
  text?: string | null;
  status?: ExpressionStatus | string | null;
};

export type ExpressionListItem = {
  id: string;
  text: string;
  kind: ExpressionKind | string;
  meaning?: string | null;
  answer?: string | null;
  region?: string | null;
  status: ExpressionStatus | string;
  themes?: ExpressionThemeSummary[];
  audioUrl?: string | null;
  viewCount?: number;
  playCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ExpressionDetail = ExpressionListItem & {
  textNormalized?: string;
  variants?: string[];
  audioDurationSeconds?: number | null;
  speakerName?: string | null;
  originFolktaleId?: string | null;
  originNote?: string | null;
  translations?: ExpressionTranslation[];
  words?: ExpressionWord[];
  examples?: ExpressionExample[];
  relations?: ExpressionRelation[];
  submittedBy?: ExpressionActorRef;
  submittedById?: string | null;
  approvedBy?: ExpressionActorRef;
  approvedAt?: string | null;
  rejectedBy?: ExpressionActorRef;
  rejectionReason?: string | null;
  rowVersion?: number;
  deletedAt?: string | null;
};

export type ExpressionsPage = {
  items: ExpressionListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type ExpressionStats = {
  byStatus: Record<string, number>;
  liveByKind: Record<string, number>;
  topThemes: Array<{
    slug: string;
    name: string;
    count: number;
  }>;
  totalViews: number;
  totalPlays: number;
  liveWithAudio: number;
};

export type ExpressionsListParams = {
  page: number;
  limit: number;
  search?: string;
  kind?: ExpressionKind;
  status?: ExpressionStatus;
  language?: ExpressionLanguage;
  theme?: string;
  region?: string;
};

export type ExpressionsListQuery = {
  page: number;
  search: string;
  kind: ExpressionKind | "";
  status: ExpressionStatus | "";
  language: ExpressionLanguage | "";
  theme: string;
  region: string;
};

export type ExpressionsSearchParams = {
  page?: string;
  search?: string;
  kind?: string;
  status?: string;
  language?: string;
  theme?: string;
  region?: string;
};

export type AddRelatedExpressionInput = {
  relatedExpressionId: string;
  relationType: RelationType;
  note: string;
};

export type ExpressionTranslationInput = {
  language: string;
  meaning: string;
  literalTranslation: string;
  answer: string;
};

export type ExpressionWordTranslationInput = {
  language: string;
  gloss: string;
};

export type ExpressionWordInput = {
  position: number;
  word: string;
  pronunciation: string | null;
  linkedWordId: string | null;
  translations: ExpressionWordTranslationInput[];
};

export type ExpressionExampleInput = {
  type: "situation" | "dialogue";
  content: string;
  order: number;
  translations: unknown[];
};

export type CreateExpressionInput = {
  text: string;
  kind: ExpressionKind;
  meaning: string;
  answer: string | null;
  variants: string[];
  region: string;
  // Audio fields are intentionally disabled for now. Uncomment in the form
  // payload builder when audio support is needed:
  // audioUrl?: string | null;
  // audioDurationSeconds?: number | null;
  // speakerName?: string | null;
  originFolktaleId: string | null;
  originNote: string | null;
  themeIds: string[];
  translations: ExpressionTranslationInput[];
  words: ExpressionWordInput[];
  examples: ExpressionExampleInput[];
};

export type UpdateExpressionInput = {
  text: string;
  kind: ExpressionKind;
  meaning: string;
  answer: string | null;
  variants: string[];
  region: string;
  // Audio fields are intentionally disabled for now (also omitted from PATCH
  // so existing audio stays untouched until the audio UI is re-enabled).
  // audioUrl?: string | null;
  // audioDurationSeconds?: number | null;
  // speakerName?: string | null;
  originFolktaleId: string | null;
  originNote: string | null;
};

export type ExpressionRegionOption = ProvinceOption;

export type ExpressionTranslationFormRow = {
  language: string;
  meaning: string;
  literalTranslation: string;
  answer: string;
};

export type ExpressionWordFormRow = {
  word: string;
  pronunciation: string;
  linkedWordId: string;
  translation: string;
  manualEntry: boolean;
};

export type ExpressionExampleFormRow = {
  type: "situation" | "dialogue";
  content: string;
};

export type ExpressionFormValues = {
  text: string;
  kind: ExpressionKind;
  meaning: string;
  answer: string;
  variants: string[];
  region: string;
  originFolktaleId: string;
  originNote: string;
  themeIds: string[];
  translations: ExpressionTranslationFormRow[];
  words: ExpressionWordFormRow[];
  examples: ExpressionExampleFormRow[];
  // Audio fields are disabled for now.
  // audioUrl: string;
  // audioDurationSeconds: string;
  // speakerName: string;
};

export type ExpressionFormErrors = Record<string, string>;

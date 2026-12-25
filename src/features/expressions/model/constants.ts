export const EXPRESSIONS_LIST_PATH = "/guonopedia/expressions";
export const EXPRESSIONS_THEMES_PATH = "/guonopedia/expressions/themes";
export const EXPRESSION_CREATE_PATH = "/guonopedia/expressions/add";
export const EXPRESSIONS_LIST_LIMIT = 10;

export const EXPRESSION_KINDS = ["proverb", "idiom", "saying", "riddle"] as const;
export type ExpressionKind = (typeof EXPRESSION_KINDS)[number];

export const EXPRESSION_STATUSES = [
  "draft",
  "pending",
  "approved",
  "rejected",
  "archived",
] as const;
export type ExpressionStatus = (typeof EXPRESSION_STATUSES)[number];

export const EXPRESSION_LANGUAGES = [
  "english",
  "spanish",
  "french",
  "german",
  "italian",
  "chinese",
  "japanese",
  "korean",
  "hindi",
  "arabic",
  "russian",
  "portuguese",
  "edo",
  "yoruba",
  "igbo",
  "hausa",
  "urhobo",
  "others",
] as const;
export type ExpressionLanguage = (typeof EXPRESSION_LANGUAGES)[number];

// Translation rows in the expression flow currently accept only English and
// Korean. Keep the rest commented for easy restoration when needed.
export const EXPRESSION_TRANSLATION_LANGUAGES = [
  "english",
  "korean",
  // "spanish",
  // "french",
  // "german",
  // "italian",
  // "chinese",
  // "japanese",
  // "hindi",
  // "arabic",
  // "russian",
  // "portuguese",
  // "edo",
  // "yoruba",
  // "igbo",
  // "hausa",
  // "urhobo",
  // "others",
] as const;
export type ExpressionTranslationLanguage =
  (typeof EXPRESSION_TRANSLATION_LANGUAGES)[number];

export const RELATION_TYPES = ["related", "opposite"] as const;
export type RelationType = (typeof RELATION_TYPES)[number];

export const KIND_LABEL_KEYS: Record<ExpressionKind, string> = {
  proverb: "expressions.kinds.proverb",
  idiom: "expressions.kinds.idiom",
  saying: "expressions.kinds.saying",
  riddle: "expressions.kinds.riddle",
};

export const STATUS_LABEL_KEYS: Record<ExpressionStatus, string> = {
  draft: "expressions.statuses.draft",
  pending: "expressions.statuses.pending",
  approved: "expressions.statuses.approved",
  rejected: "expressions.statuses.rejected",
  archived: "expressions.statuses.archived",
};

export const RELATION_TYPE_LABEL_KEYS: Record<RelationType, string> = {
  related: "expressions.related.types.related",
  opposite: "expressions.related.types.opposite",
};

export const LANGUAGE_LABEL_KEYS: Record<ExpressionLanguage, string> = {
  english: "languages.english",
  spanish: "languages.spanish",
  french: "languages.french",
  german: "languages.german",
  italian: "languages.italian",
  chinese: "languages.chinese",
  japanese: "languages.japanese",
  korean: "languages.korean",
  hindi: "languages.hindi",
  arabic: "languages.arabic",
  russian: "languages.russian",
  portuguese: "languages.portuguese",
  edo: "languages.edo",
  yoruba: "languages.yoruba",
  igbo: "languages.igbo",
  hausa: "languages.hausa",
  urhobo: "languages.urhobo",
  others: "languages.others",
};

export const EXAMPLE_TYPE_LABEL_KEYS: Record<string, string> = {
  situation: "expressions.exampleTypes.situation",
  dialogue: "expressions.exampleTypes.dialogue",
  other: "expressions.exampleTypes.other",
};

export function expressionDetailHref(id: string): string {
  return `${EXPRESSIONS_LIST_PATH}/${id}`;
}

export function expressionEditHref(id: string): string {
  return `${EXPRESSIONS_LIST_PATH}/${id}/edit`;
}

export function isExpressionKind(value: string): value is ExpressionKind {
  return (EXPRESSION_KINDS as readonly string[]).includes(value);
}

export function isExpressionStatus(value: string): value is ExpressionStatus {
  return (EXPRESSION_STATUSES as readonly string[]).includes(value);
}

export function isExpressionLanguage(value: string): value is ExpressionLanguage {
  return (EXPRESSION_LANGUAGES as readonly string[]).includes(value);
}

export function isRelationType(value: string): value is RelationType {
  return (RELATION_TYPES as readonly string[]).includes(value);
}

/** Drafts can be submitted for review from the expression detail page. */
export function canSubmitExpression(status: string): boolean {
  return status === "draft";
}

/** Pending expressions can be withdrawn back to drafts for editing. */
export function canWithdrawExpression(status: string): boolean {
  return status === "pending";
}

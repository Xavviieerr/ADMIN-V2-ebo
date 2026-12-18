import {
  EXPRESSION_KINDS,
  EXPRESSION_LANGUAGES,
  type ExpressionKind,
} from "../model/constants";
import { emptyExpressionFormValues } from "../model/form";
import type {
  ExpressionExampleFormRow,
  ExpressionFormValues,
  ExpressionTranslationFormRow,
  ExpressionWordFormRow,
} from "../model/types";

export const EXPRESSION_CREATE_DRAFT_KEY =
  "guono-admin:expression-create-draft:v1";

export type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function defaultDraftStorage(): DraftStorage | null {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringOr(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeKind(value: unknown): ExpressionKind {
  return (EXPRESSION_KINDS as readonly string[]).includes(String(value))
    ? (value as ExpressionKind)
    : "proverb";
}

function normalizeLanguage(value: unknown): string {
  const language = stringOr(value, "english");
  return (EXPRESSION_LANGUAGES as readonly string[]).includes(language)
    ? language
    : "english";
}

function normalizeTranslations(value: unknown): ExpressionTranslationFormRow[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    language: normalizeLanguage(row.language),
    meaning: stringOr(row.meaning),
    literalTranslation: stringOr(row.literalTranslation),
    answer: stringOr(row.answer),
  }));
}

function normalizeWords(value: unknown): ExpressionWordFormRow[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    word: stringOr(row.word),
    pronunciation: stringOr(row.pronunciation),
    linkedWordId: stringOr(row.linkedWordId),
  }));
}

function normalizeExamples(value: unknown): ExpressionExampleFormRow[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    type: row.type === "dialogue" ? "dialogue" : "situation",
    content: stringOr(row.content),
  }));
}

export function normalizeExpressionDraft(raw: unknown): ExpressionFormValues | null {
  if (!isRecord(raw)) return null;
  const base = emptyExpressionFormValues();
  const variants = Array.isArray(raw.variants)
    ? raw.variants.filter((item): item is string => typeof item === "string")
    : [];
  const themeIds = Array.isArray(raw.themeIds)
    ? raw.themeIds.filter((item): item is string => typeof item === "string")
    : [];

  return {
    ...base,
    text: stringOr(raw.text),
    kind: normalizeKind(raw.kind),
    meaning: stringOr(raw.meaning),
    answer: stringOr(raw.answer),
    variants,
    region: stringOr(raw.region),
    originFolktaleId: stringOr(raw.originFolktaleId),
    originNote: stringOr(raw.originNote),
    themeIds,
    translations: normalizeTranslations(raw.translations),
    words: normalizeWords(raw.words),
    examples: normalizeExamples(raw.examples),
  };
}

export function loadExpressionDraft(
  storage: DraftStorage | null = defaultDraftStorage(),
): ExpressionFormValues | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(EXPRESSION_CREATE_DRAFT_KEY);
    if (!raw) return null;
    return normalizeExpressionDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveExpressionDraft(
  values: ExpressionFormValues,
  storage: DraftStorage | null = defaultDraftStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(EXPRESSION_CREATE_DRAFT_KEY, JSON.stringify(values));
  } catch {
    // Draft persistence is best effort; the form still works without storage.
  }
}

export function clearExpressionDraft(
  storage: DraftStorage | null = defaultDraftStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(EXPRESSION_CREATE_DRAFT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

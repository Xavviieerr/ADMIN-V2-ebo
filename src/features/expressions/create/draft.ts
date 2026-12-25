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

export const EXPRESSION_DRAFT_MODULE = "expressions";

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
  return value.filter(isRecord).map((row) => {
    const linkedWordId = stringOr(row.linkedWordId);
    const word = stringOr(row.word);
    const translation = stringOr(row.translation);
    const manualEntry =
      typeof row.manualEntry === "boolean"
        ? row.manualEntry
        : !linkedWordId && Boolean(word || translation);
    return {
      word,
      pronunciation: stringOr(row.pronunciation),
      linkedWordId,
      translation,
      manualEntry,
    };
  });
}

function normalizeExamples(value: unknown): ExpressionExampleFormRow[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    type: row.type === "dialogue" ? "dialogue" : "situation",
    content: stringOr(row.content),
  }));
}

export function normalizeExpressionDraft(
  raw: unknown,
): ExpressionFormValues | null {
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

export function isExpressionDraftEmpty(values: ExpressionFormValues): boolean {
  return (
    values.text.trim() === "" &&
    values.meaning.trim() === "" &&
    values.answer.trim() === "" &&
    values.region.trim() === "" &&
    values.originFolktaleId.trim() === "" &&
    values.originNote.trim() === "" &&
    values.variants.every((variant) => variant.trim() === "") &&
    values.themeIds.length === 0 &&
    values.translations.length === 0 &&
    values.words.length === 0 &&
    values.examples.length === 0
  );
}

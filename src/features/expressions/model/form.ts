import type {
  CreateExpressionInput,
  ExpressionDetail,
  ExpressionFormErrors,
  ExpressionFormValues,
  ExpressionRegionOption,
  ExpressionTranslationFormRow,
  ExpressionWordFormRow,
  ExpressionExampleFormRow,
  UpdateExpressionInput,
} from "./types";
import { EXPRESSION_KINDS, type ExpressionKind } from "./constants";
import { isUuid } from "./list-query";

export const DEFAULT_EXPRESSION_TRANSLATION: ExpressionTranslationFormRow = {
  language: "english",
  meaning: "",
  literalTranslation: "",
  answer: "",
};

export const DEFAULT_EXPRESSION_WORD: ExpressionWordFormRow = {
  word: "",
  pronunciation: "",
  linkedWordId: "",
};

export const DEFAULT_EXPRESSION_EXAMPLE: ExpressionExampleFormRow = {
  type: "situation",
  content: "",
};

export function emptyExpressionFormValues(): ExpressionFormValues {
  return {
    text: "",
    kind: "proverb",
    meaning: "",
    answer: "",
    variants: [],
    region: "",
    originFolktaleId: "",
    originNote: "",
    themeIds: [],
    translations: [],
    words: [],
    examples: [],
    // Audio fields are disabled for now.
    // audioUrl: "",
    // audioDurationSeconds: "",
    // speakerName: "",
  };
}

export function expressionFormValuesFromDetail(
  detail: ExpressionDetail,
): ExpressionFormValues {
  return {
    text: detail.text ?? "",
    kind:
      detail.kind && (EXPRESSION_KINDS as readonly string[]).includes(detail.kind)
        ? (detail.kind as ExpressionKind)
        : "proverb",
    meaning: detail.meaning ?? "",
    answer: detail.answer ?? "",
    variants: [...(detail.variants ?? [])],
    region: detail.region ?? "",
    originFolktaleId: detail.originFolktaleId ?? "",
    originNote: detail.originNote ?? "",
    themeIds: (detail.themes ?? []).map((theme) => theme.id),
    translations: (detail.translations ?? []).map((translation) => ({
      language: translation.language ?? "english",
      meaning: translation.meaning ?? "",
      literalTranslation: translation.literalTranslation ?? "",
      answer: translation.answer ?? "",
    })),
    words: (detail.words ?? []).map((word) => ({
      word: word.word ?? "",
      pronunciation: word.pronunciation ?? "",
      linkedWordId: word.linkedWordId ?? "",
    })),
    examples: (detail.examples ?? []).map((example) => ({
      type: example.type === "dialogue" ? "dialogue" : "situation",
      content: example.content ?? "",
    })),
    // Audio fields are disabled for now.
    // audioUrl: detail.audioUrl ?? "",
    // audioDurationSeconds:
    //   detail.audioDurationSeconds !== null &&
    //   detail.audioDurationSeconds !== undefined
    //     ? String(detail.audioDurationSeconds)
    //     : "",
    // speakerName: detail.speakerName ?? "",
  };
}

export function validateExpressionForm(
  values: ExpressionFormValues,
  mode: "create" | "edit" = "create",
): ExpressionFormErrors {
  const errors: ExpressionFormErrors = {};

  if (!values.text.trim()) errors.text = "Expression text is required.";
  if (!values.kind) errors.kind = "Select a kind.";
  if (!values.meaning.trim()) {
    errors.meaning = "Meaning is required.";
  } else if (values.meaning.trim().length < 2) {
    errors.meaning = "Meaning must be at least 2 characters.";
  }
  if (!values.region.trim()) errors.region = "Region is required.";
  if (values.kind === "riddle" && !values.answer.trim()) {
    errors.answer = "Answer is required for riddles.";
  }

  const originFolktaleId = values.originFolktaleId.trim();
  if (originFolktaleId && !isUuid(originFolktaleId)) {
    errors.originFolktaleId = "Origin folktale ID must be a valid UUID.";
  }

  if (mode === "create") {
    values.translations.forEach((row, index) => {
      if (!row.language.trim()) {
        errors[`translations.${index}.language`] = "Select a language.";
      }
      if (!row.meaning.trim()) {
        errors[`translations.${index}.meaning`] =
          "Translation meaning is required.";
      } else if (row.meaning.trim().length < 2) {
        errors[`translations.${index}.meaning`] =
          "Translation meaning must be at least 2 characters.";
      }
      if (!row.literalTranslation.trim()) {
        errors[`translations.${index}.literalTranslation`] =
          "Literal translation is required.";
      } else if (row.literalTranslation.trim().length < 2) {
        errors[`translations.${index}.literalTranslation`] =
          "Literal translation must be at least 2 characters.";
      }
    });

    values.words.forEach((row, index) => {
      if (!row.word.trim()) {
        errors[`words.${index}.word`] = "Word is required.";
      }
      const linkedWordId = row.linkedWordId.trim();
      if (linkedWordId && !isUuid(linkedWordId)) {
        errors[`words.${index}.linkedWordId`] =
          "Linked dictionary word ID must be a valid UUID.";
      }
    });

    values.examples.forEach((row, index) => {
      if (row.type !== "situation" && row.type !== "dialogue") {
        errors[`examples.${index}.type`] = "Select an example type.";
      }
      if (row.content.trim().length < 5) {
        errors[`examples.${index}.content`] =
          "Example content must be at least 5 characters.";
      }
    });
  }

  return errors;
}

export function buildCreateExpressionPayload(
  values: ExpressionFormValues,
): CreateExpressionInput {
  const isRiddle = values.kind === "riddle";
  return {
    text: values.text.trim(),
    kind: values.kind,
    meaning: values.meaning.trim(),
    answer: isRiddle && values.answer.trim() ? values.answer.trim() : null,
    variants: values.variants.map((variant) => variant.trim()).filter(Boolean),
    region: values.region.trim(),
    // Audio fields are intentionally disabled; backend accepts omitting them.
    // audioUrl: values.audioUrl.trim() || null,
    // audioDurationSeconds: values.audioDurationSeconds.trim()
    //   ? Number(values.audioDurationSeconds)
    //   : null,
    // speakerName: values.speakerName.trim() || null,
    originFolktaleId: values.originFolktaleId.trim() || null,
    originNote: values.originNote.trim() || null,
    themeIds: values.themeIds,
    translations: values.translations.map((row) => ({
      language: row.language,
      meaning: row.meaning.trim(),
      literalTranslation: row.literalTranslation.trim(),
      // Translation DTO requires a string answer; non-riddles send an empty
      // string (verified accepted by the backend).
      answer: isRiddle && row.answer.trim() ? row.answer.trim() : "",
    })),
    // Position/order are derived from list order; admins never edit them.
    words: values.words.map((row, index) => ({
      position: index + 1,
      word: row.word.trim(),
      pronunciation: row.pronunciation.trim() || null,
      linkedWordId: row.linkedWordId.trim() || null,
      translations: [],
    })),
    examples: values.examples.map((row, index) => ({
      type: row.type,
      content: row.content.trim(),
      order: index + 1,
      translations: [],
    })),
  };
}

export function buildUpdateExpressionPayload(
  values: ExpressionFormValues,
): UpdateExpressionInput {
  const isRiddle = values.kind === "riddle";
  return {
    text: values.text.trim(),
    kind: values.kind,
    meaning: values.meaning.trim(),
    answer: isRiddle && values.answer.trim() ? values.answer.trim() : null,
    variants: values.variants.map((variant) => variant.trim()).filter(Boolean),
    region: values.region.trim(),
    // Audio fields are disabled and omitted so existing audio is preserved.
    // audioUrl: values.audioUrl.trim() || null,
    // audioDurationSeconds: values.audioDurationSeconds.trim()
    //   ? Number(values.audioDurationSeconds)
    //   : null,
    // speakerName: values.speakerName.trim() || null,
    originFolktaleId: values.originFolktaleId.trim() || null,
    originNote: values.originNote.trim() || null,
  };
}

export function haveSameThemeIds(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

/**
 * /provinces/all returns some names with trailing whitespace and occasional
 * duplicates. Trim, drop blanks and de-duplicate case-insensitively while
 * keeping the first display casing.
 */
export function normalizeExpressionRegionNames(
  options: ExpressionRegionOption[],
): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  options.forEach((option) => {
    const name = option.name.trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) return;
    seen.add(key);
    names.push(name);
  });
  return names;
}

/** Maps a validation error key to the DOM id of the field that owns it. */
export function expressionErrorFieldId(key: string): string {
  if (key.startsWith("translations.")) {
    const [, index, field] = key.split(".");
    if (field === "language") {
      return `expression-translation-language-${index}`;
    }
    if (field === "literalTranslation") {
      return `expression-translation-literal-${index}`;
    }
    if (field === "answer") {
      return `expression-translation-answer-${index}`;
    }
    return `expression-translation-meaning-${index}`;
  }
  if (key.startsWith("words.")) {
    const [, index, field] = key.split(".");
    if (field === "word") return `expression-word-word-${index}`;
    if (field === "linkedWordId") return `expression-word-linked-${index}`;
    return `expression-word-pronunciation-${index}`;
  }
  if (key.startsWith("examples.")) {
    const [, index, field] = key.split(".");
    if (field === "type") return `expression-example-type-${index}`;
    return `expression-example-content-${index}`;
  }
  const ids: Record<string, string> = {
    text: "expression-text",
    kind: "expression-kind",
    meaning: "expression-meaning",
    region: "expression-region",
    answer: "expression-answer",
    originFolktaleId: "expression-origin-folktale",
    originNote: "expression-origin-note",
  };
  return ids[key] ?? "expression-form-errors";
}

"use client";

import { useCallback, useState } from "react";
import {
  DEFAULT_EXPRESSION_EXAMPLE,
  DEFAULT_EXPRESSION_TRANSLATION,
  DEFAULT_EXPRESSION_WORD,
  emptyExpressionFormValues,
} from "../model/form";
import type {
  ExpressionExampleFormRow,
  ExpressionFormErrors,
  ExpressionFormValues,
  ExpressionTranslationFormRow,
  ExpressionWordFormRow,
} from "../model/types";
import type { ExpressionFieldHandlers } from "../components/fields/types";

export function useExpressionFormState({
  initialValues,
  onChange,
}: {
  initialValues?:
    | ExpressionFormValues
    | (() => ExpressionFormValues);
  onChange?: () => void;
} = {}) {
  const [values, setValues] = useState<ExpressionFormValues>(
    initialValues ?? emptyExpressionFormValues,
  );
  const [errors, setErrors] = useState<ExpressionFormErrors>({});

  const notifyChange = useCallback(() => {
    onChange?.();
  }, [onChange]);

  const clearError = useCallback((key: string) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }, []);

  const replaceValues = useCallback((next: ExpressionFormValues) => {
    setValues(next);
    setErrors({});
  }, []);

  const updateField: ExpressionFieldHandlers["updateField"] = useCallback(
    (key, value) => {
      setValues((previous) => ({ ...previous, [key]: value }));
      clearError(String(key));
      notifyChange();
    },
    [clearError, notifyChange],
  );

  const updateVariant = useCallback(
    (index: number, value: string) => {
      setValues((previous) => ({
        ...previous,
        variants: previous.variants.map((item, i) =>
          i === index ? value : item,
        ),
      }));
      notifyChange();
    },
    [notifyChange],
  );

  const addTranslation = useCallback(() => {
    setValues((previous) => ({
      ...previous,
      translations: [
        ...previous.translations,
        { ...DEFAULT_EXPRESSION_TRANSLATION },
      ],
    }));
    notifyChange();
  }, [notifyChange]);

  const updateTranslation = useCallback(
    (index: number, patch: Partial<ExpressionTranslationFormRow>) => {
      setValues((previous) => ({
        ...previous,
        translations: previous.translations.map((row, i) =>
          i === index ? { ...row, ...patch } : row,
        ),
      }));
      Object.keys(patch).forEach((key) =>
        clearError(`translations.${index}.${key}`),
      );
      notifyChange();
    },
    [clearError, notifyChange],
  );

  const removeTranslation = useCallback(
    (index: number) => {
      setValues((previous) => ({
        ...previous,
        translations: previous.translations.filter((_, i) => i !== index),
      }));
      notifyChange();
    },
    [notifyChange],
  );

  const addWord = useCallback(() => {
    setValues((previous) => ({
      ...previous,
      words: [...previous.words, { ...DEFAULT_EXPRESSION_WORD }],
    }));
    notifyChange();
  }, [notifyChange]);

  const updateWord = useCallback(
    (index: number, patch: Partial<ExpressionWordFormRow>) => {
      setValues((previous) => ({
        ...previous,
        words: previous.words.map((row, i) =>
          i === index ? { ...row, ...patch } : row,
        ),
      }));
      Object.keys(patch).forEach((key) => clearError(`words.${index}.${key}`));
      notifyChange();
    },
    [clearError, notifyChange],
  );

  const removeWord = useCallback(
    (index: number) => {
      setValues((previous) => ({
        ...previous,
        words: previous.words.filter((_, i) => i !== index),
      }));
      notifyChange();
    },
    [notifyChange],
  );

  const addExample = useCallback(() => {
    setValues((previous) => ({
      ...previous,
      examples: [...previous.examples, { ...DEFAULT_EXPRESSION_EXAMPLE }],
    }));
    notifyChange();
  }, [notifyChange]);

  const updateExample = useCallback(
    (index: number, patch: Partial<ExpressionExampleFormRow>) => {
      setValues((previous) => ({
        ...previous,
        examples: previous.examples.map((row, i) =>
          i === index ? { ...row, ...patch } : row,
        ),
      }));
      Object.keys(patch).forEach((key) =>
        clearError(`examples.${index}.${key}`),
      );
      notifyChange();
    },
    [clearError, notifyChange],
  );

  const removeExample = useCallback(
    (index: number) => {
      setValues((previous) => ({
        ...previous,
        examples: previous.examples.filter((_, i) => i !== index),
      }));
      notifyChange();
    },
    [notifyChange],
  );

  const toggleTheme = useCallback(
    (themeId: string) => {
      setValues((previous) => ({
        ...previous,
        themeIds: previous.themeIds.includes(themeId)
          ? previous.themeIds.filter((id) => id !== themeId)
          : [...previous.themeIds, themeId],
      }));
      notifyChange();
    },
    [notifyChange],
  );

  const handlers: ExpressionFieldHandlers = {
    updateField,
    updateVariant,
    updateTranslation,
    removeTranslation,
    addTranslation,
    updateWord,
    removeWord,
    addWord,
    updateExample,
    removeExample,
    addExample,
    toggleTheme,
  };

  return {
    values,
    errors,
    setErrors,
    replaceValues,
    clearError,
    handlers,
  };
}

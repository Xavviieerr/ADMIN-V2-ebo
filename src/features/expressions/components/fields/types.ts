import type {
  ExpressionExampleFormRow,
  ExpressionFormValues,
  ExpressionTranslationFormRow,
  ExpressionWordFormRow,
} from "../../model/types";

export type ExpressionFieldHandlers = {
  updateField: <K extends keyof ExpressionFormValues>(
    key: K,
    value: ExpressionFormValues[K],
  ) => void;
  updateVariant: (index: number, value: string) => void;
  updateTranslation: (
    index: number,
    patch: Partial<ExpressionTranslationFormRow>,
  ) => void;
  removeTranslation: (index: number) => void;
  addTranslation: () => void;
  updateWord: (index: number, patch: Partial<ExpressionWordFormRow>) => void;
  removeWord: (index: number) => void;
  addWord: () => void;
  updateExample: (
    index: number,
    patch: Partial<ExpressionExampleFormRow>,
  ) => void;
  removeExample: (index: number) => void;
  addExample: () => void;
  toggleTheme: (themeId: string) => void;
};

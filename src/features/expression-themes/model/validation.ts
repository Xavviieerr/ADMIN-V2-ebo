import type {
  ThemeFormFieldErrors,
  ThemeFormValues,
  ThemeTranslationFormValues,
  TranslationFormFieldErrors,
} from "./types";

export const MAX_THEME_ICON_BYTES = 500 * 1024;

export type ThemeIconValidationError = "iconType" | "iconSize";

export function validateThemeIconFile(file: {
  type: string;
  size: number;
}): ThemeIconValidationError | null {
  if (!file.type.startsWith("image/")) return "iconType";
  if (file.size > MAX_THEME_ICON_BYTES) return "iconSize";
  return null;
}

export function slugifyThemeName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validateThemeForm(values: ThemeFormValues): ThemeFormFieldErrors {
  const errors: ThemeFormFieldErrors = {};
  if (!values.name.trim()) errors.name = "nameRequired";
  return errors;
}

/** New themes append after the existing ones; existing order is preserved on edit. */
export function nextThemeOrder(
  themes: Array<{ order?: number | null }>,
): number {
  const highest = themes.reduce((max, theme) => {
    const order = Number(theme.order);
    return Number.isFinite(order) ? Math.max(max, order) : max;
  }, 0);
  return Math.floor(highest) + 1;
}

export function validateTranslationForm(
  values: ThemeTranslationFormValues,
): TranslationFormFieldErrors {
  const errors: TranslationFormFieldErrors = {};
  if (!values.language.trim()) errors.language = "languageRequired";
  if (!values.name.trim()) errors.name = "nameRequired";
  return errors;
}

export function themeDisplayName(theme: {
  name?: string | null;
  translations?: { language: string; name: string }[];
  slug?: string;
}): string {
  if (theme.name?.trim()) return theme.name.trim();
  const english = theme.translations?.find(
    (translation) =>
      translation.language === "english" && translation.name?.trim(),
  );
  if (english) return english.name.trim();
  const first = theme.translations?.find((translation) => translation.name?.trim());
  if (first) return first.name.trim();
  return theme.slug || "—";
}

export const SETTINGS_CATEGORIES = [
  "account",
  "donations",
  "province",
  "resources",
  "session",
] as const;

export type SettingsCategory = (typeof SETTINGS_CATEGORIES)[number];

export const DEFAULT_SETTINGS_CATEGORY: SettingsCategory = "account";

export function normalizeSettingsCategory(
  value: string | undefined,
): SettingsCategory {
  return SETTINGS_CATEGORIES.includes(value as SettingsCategory)
    ? (value as SettingsCategory)
    : DEFAULT_SETTINGS_CATEGORY;
}

export function settingsCategoryHref(category: SettingsCategory): string {
  return `/settings?category=${category}`;
}

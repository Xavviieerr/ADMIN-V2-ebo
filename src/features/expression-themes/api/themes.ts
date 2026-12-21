import { uploadImageVariants } from "@/features/shared/api/upload-image";
import type {
  ExpressionTheme,
  ThemeTranslation,
} from "../model/types";
import { MAX_THEME_ICON_BYTES } from "../model/validation";
import { apiDelete, apiGet, apiSend, type ApiToken } from "./client";

export type ThemeCreateInput = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
  translations: [];
};

export type ThemeUpdateInput = {
  name: string;
  description: string;
  icon: string;
  order: number;
  isActive: boolean;
};

export type ThemeTranslationCreateInput = {
  language: string;
  name: string;
  description: string;
};

export type ThemeTranslationUpdateInput = {
  name: string;
  description: string;
};

function normalizeTranslation(raw: unknown): ThemeTranslation | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Partial<ThemeTranslation>;
  if (typeof record.language !== "string" || !record.language) return null;
  return {
    id: typeof record.id === "string" ? record.id : undefined,
    themeId: typeof record.themeId === "string" ? record.themeId : undefined,
    language: record.language,
    name: typeof record.name === "string" ? record.name : "",
    description:
      typeof record.description === "string" ? record.description : null,
  };
}

export function normalizeTheme(raw: unknown): ExpressionTheme | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Partial<ExpressionTheme> & {
    translations?: unknown;
  };
  if (typeof record.id !== "string" || !record.id) return null;

  const translations = Array.isArray(record.translations)
    ? record.translations
        .map(normalizeTranslation)
        .filter((item): item is ThemeTranslation => item !== null)
    : [];

  return {
    id: record.id,
    name: typeof record.name === "string" ? record.name : null,
    slug: typeof record.slug === "string" ? record.slug : "",
    description:
      typeof record.description === "string" ? record.description : null,
    icon: typeof record.icon === "string" ? record.icon : null,
    order: typeof record.order === "number" ? record.order : null,
    isActive: typeof record.isActive === "boolean" ? record.isActive : undefined,
    translations,
    createdAt: typeof record.createdAt === "string" ? record.createdAt : undefined,
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : undefined,
  };
}

function normalizeThemeList(raw: unknown): ExpressionTheme[] {
  const candidates = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)
      ? ((raw as { items: unknown[] }).items)
      : [];
  return candidates
    .map(normalizeTheme)
    .filter((theme): theme is ExpressionTheme => theme !== null);
}

export async function fetchExpressionThemes(
  token: ApiToken,
): Promise<ExpressionTheme[]> {
  const raw = await apiGet<unknown>(
    "/admin/expression-themes/list",
    token,
    "Failed to load expression themes",
  );
  return normalizeThemeList(raw);
}

export async function uploadThemeIcon(
  file: File,
  token: ApiToken,
): Promise<string> {
  if (file.size > MAX_THEME_ICON_BYTES) {
    throw new Error("Image must be 500KB or smaller.");
  }
  const variants = await uploadImageVariants(file, token, {
    endpoint: "/expressions/image/upload",
    preferredFormat: "webp",
    quality: 80,
    fallbackMessage: "Failed to upload theme icon",
  });
  const url =
    variants.original ||
    variants.medium ||
    variants.large ||
    variants.small ||
    variants.thumbnail ||
    "";
  if (!url) throw new Error("Image upload did not return a URL");
  return url;
}

export async function createExpressionTheme(
  input: ThemeCreateInput,
  token: ApiToken,
): Promise<ExpressionTheme | null> {
  const raw = await apiSend<unknown>(
    "/admin/expression-themes",
    "POST",
    input,
    token,
    "Couldn't create theme. Please try again.",
  );
  return normalizeTheme(raw);
}

export async function updateExpressionTheme(
  id: string,
  input: ThemeUpdateInput,
  token: ApiToken,
): Promise<ExpressionTheme | null> {
  const raw = await apiSend<unknown>(
    `/admin/expression-themes/${encodeURIComponent(id)}`,
    "PATCH",
    input,
    token,
    "Couldn't update theme. Please try again.",
  );
  return normalizeTheme(raw);
}

export async function deleteExpressionTheme(
  id: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/admin/expression-themes/${encodeURIComponent(id)}`,
    token,
    "Couldn't delete theme. Please try again.",
  );
}

export async function addThemeTranslation(
  themeId: string,
  input: ThemeTranslationCreateInput,
  token: ApiToken,
): Promise<ThemeTranslation | null> {
  const raw = await apiSend<unknown>(
    `/admin/expression-themes/${encodeURIComponent(themeId)}/translations`,
    "POST",
    input,
    token,
    "Couldn't add translation. Please try again.",
  );
  return normalizeTranslation(raw);
}

export async function updateThemeTranslation(
  themeId: string,
  language: string,
  input: ThemeTranslationUpdateInput,
  token: ApiToken,
): Promise<ThemeTranslation | null> {
  const raw = await apiSend<unknown>(
    `/admin/expression-themes/${encodeURIComponent(themeId)}/translations/${encodeURIComponent(language)}`,
    "PATCH",
    input,
    token,
    "Couldn't update translation. Please try again.",
  );
  return normalizeTranslation(raw);
}

export async function deleteThemeTranslation(
  themeId: string,
  language: string,
  token: ApiToken,
): Promise<void> {
  await apiDelete(
    `/admin/expression-themes/${encodeURIComponent(themeId)}/translations/${encodeURIComponent(language)}`,
    token,
    "Couldn't delete translation. Please try again.",
  );
}

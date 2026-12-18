export type ThemeTranslation = {
  id?: string;
  themeId?: string;
  language: string;
  name: string;
  description?: string | null;
};

export type ExpressionTheme = {
  id: string;
  name?: string | null;
  slug: string;
  description?: string | null;
  icon?: string | null;
  order?: number | null;
  isActive?: boolean;
  translations?: ThemeTranslation[];
  createdAt?: string;
  updatedAt?: string;
};

export type ThemeFormValues = {
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
};

export type ThemeTranslationFormValues = {
  language: string;
  name: string;
  description: string;
};

export type ThemeFormFieldErrors = {
  name?: "nameRequired";
};

export type TranslationFormFieldErrors = {
  language?: "languageRequired";
  name?: "nameRequired";
};

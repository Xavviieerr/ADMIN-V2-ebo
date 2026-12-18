"use client";

import React, { useMemo } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ExpressionFormValues } from "../../model/types";
import type { ExpressionTheme } from "@/features/expression-themes/model/types";

export function ThemesFields({
  values,
  themes,
  canEditThemes,
  toggleTheme,
}: {
  values: ExpressionFormValues;
  themes: ExpressionTheme[];
  canEditThemes: boolean;
  toggleTheme: (themeId: string) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const sortedThemes = useMemo(
    () => [...themes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [themes],
  );

  if (sortedThemes.length === 0) {
    return (
      <p className="text-sm text-gray-400">
        {t("expressions.form.noThemes", "No themes available.")}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {sortedThemes.map((theme) => {
        const checked = values.themeIds.includes(theme.id);
        const inactive = theme.isActive === false;
        // Backend rejects inactive themes on create and on set-themes.
        // An already-attached inactive theme can still be removed.
        const themeDisabled = !canEditThemes || (inactive && !checked);
        return (
          <label
            key={theme.id}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
              checked
                ? "border-foreground-50 bg-foreground-50/10"
                : "border-white/15 bg-white/5"
            } ${
              themeDisabled
                ? "cursor-not-allowed opacity-70"
                : "cursor-pointer"
            }`}
          >
            <input
              type="checkbox"
              checked={checked}
              disabled={themeDisabled}
              onChange={() => toggleTheme(theme.id)}
              className="h-4 w-4 accent-[#ffe6b0]"
            />
            <span>
              {theme.name || theme.slug}
              {theme.isActive === false
                ? ` (${t("common.inactive", "Inactive")})`
                : ""}
            </span>
          </label>
        );
      })}
    </div>
  );
}

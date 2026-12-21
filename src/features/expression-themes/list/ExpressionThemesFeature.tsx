"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Languages,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_THEME_PERMISSIONS } from "@/types/permissions";
import { EXPRESSIONS_LIST_PATH } from "@/features/expressions/model/constants";
import type { ExpressionStats } from "@/features/expressions/model/types";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { fetchExpressionThemes } from "../api/themes";
import type { ExpressionTheme } from "../model/types";
import { buildThemeUsageCounts, themeUsageCount } from "../model/usage";
import { themeDisplayName } from "../model/validation";
import ThemeFormDialog from "../components/ThemeFormDialog";
import ThemeDeleteDialog from "../components/ThemeDeleteDialog";
import ThemeTranslationsDialog from "../components/ThemeTranslationsDialog";

function expressionsForThemeHref(themeId: string): string {
  const params = new URLSearchParams({ theme: themeId });
  return `${EXPRESSIONS_LIST_PATH}?${params.toString()}`;
}

const ExpressionThemesFeature = ({
  initialThemes,
  loadError,
  stats,
  statsError,
}: {
  initialThemes: ExpressionTheme[] | null;
  loadError?: string;
  stats: ExpressionStats | null;
  statsError?: string;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(EXPRESSION_THEME_PERMISSIONS.create);
  const canEdit = hasPermission(EXPRESSION_THEME_PERMISSIONS.edit);
  const canDelete = hasPermission(EXPRESSION_THEME_PERMISSIONS.delete);
  const [themes, setThemes] = useState<ExpressionTheme[]>(initialThemes ?? []);
  const [formState, setFormState] = useState<{
    mode: "create" | "edit";
    theme?: ExpressionTheme | null;
  } | null>(null);
  const [deletingTheme, setDeletingTheme] = useState<ExpressionTheme | null>(null);
  const [translatingThemeId, setTranslatingThemeId] = useState<string | null>(null);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (initialThemes) setThemes(initialThemes);
  }, [initialThemes]);

  const translatingTheme = translatingThemeId
    ? themes.find((theme) => theme.id === translatingThemeId) ?? null
    : null;

  const reloadThemes = async () => {
    setReloading(true);
    try {
      const fresh = await fetchExpressionThemes(tokenStorage.getAccessToken());
      setThemes(fresh);
    } catch {
      router.refresh();
    } finally {
      setReloading(false);
    }
  };

  const handleSaved = (
    saved: ExpressionTheme | null,
    mode: "create" | "edit",
  ) => {
    if (!saved?.id) {
      void reloadThemes();
      return;
    }
    setThemes((previous) => {
      if (mode === "create") {
        return [...previous, saved].sort(
          (a, b) => (a.order ?? 0) - (b.order ?? 0),
        );
      }
      return previous.map((theme) =>
        theme.id === saved.id ? { ...theme, ...saved } : theme,
      );
    });
  };

  const handleDeleted = (id: string) => {
    setThemes((previous) => previous.filter((theme) => theme.id !== id));
    if (translatingThemeId === id) setTranslatingThemeId(null);
  };

  const handleThemeChange = (updated: ExpressionTheme) => {
    setThemes((previous) =>
      previous.map((theme) => (theme.id === updated.id ? updated : theme)),
    );
  };

  const isLoading = initialThemes === null;
  const sortedThemes = [...themes].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const usageCounts = buildThemeUsageCounts(stats, statsError);

  return (
    <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 pb-20 font-plus-sans text-white custom-scrollbar sm:p-4 md:p-6 lg:p-8">
      <Link
        href={EXPRESSIONS_LIST_PATH}
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("expressionThemes.backToExpressions", "Back to expressions")}
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold">
            {t("expressionThemes.overviewTitle", "Expression themes")}
          </h1>
          <p className="text-sm text-gray-500">
            {t(
              "expressionThemes.manage",
              "Manage themes used to group expressions in Guonopedia.",
            )}
          </p>
        </div>

        {!isLoading && canCreate && (
          <button
            type="button"
            onClick={() => setFormState({ mode: "create", theme: null })}
            className="primary-btn flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            {t("expressionThemes.addTheme", "Add theme")}
          </button>
        )}
      </div>

      {isLoading ? (
        <div
          role="alert"
          className="mt-8 flex w-full flex-col items-center gap-3 rounded-md bg-gray-txt-100 p-6 text-center"
        >
          <p className="font-medium">
            {t(
              "expressionThemes.list.loadFailed",
              "Failed to load expression themes",
            )}
          </p>
          {loadError && <p className="break-words text-sm text-gray-300">{loadError}</p>}
          <button
            type="button"
            onClick={() => router.refresh()}
            disabled={reloading}
            className="secondary-btn disabled:opacity-50"
          >
            {t("common.retry", "Retry")}
          </button>
        </div>
      ) : sortedThemes.length === 0 ? (
        <div className="mt-8 rounded-md bg-gray-txt-100 p-10 text-center text-sm text-gray-400">
          {t("expressionThemes.list.empty", "No expression themes yet.")}
        </div>
      ) : (
        <>
          <div className="mt-8 hidden overflow-hidden rounded bg-[#1E1E1E] lg:block">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-white/10 bg-gray-txt-100 text-sm font-medium">
                  <tr>
                    <th scope="col" className="p-5 text-left font-medium text-white">
                      {t("expressionThemes.table.theme", "Theme")}
                    </th>
                    <th scope="col" className="p-5 text-left font-medium text-white">
                      {t("expressionThemes.table.slug", "Slug")}
                    </th>
                    <th scope="col" className="p-5 text-left font-medium text-white">
                      {t("expressionThemes.table.description", "Description")}
                    </th>
                    <th scope="col" className="p-5 text-left font-medium text-white">
                      {t("expressionThemes.table.expressions", "Times Used")}
                    </th>
                    <th scope="col" className="p-5 text-left font-medium text-white">
                      {t("expressionThemes.table.translations", "Translations")}
                    </th>
                    <th scope="col" className="p-5 text-right font-medium text-white">
                      {t("common.actions", "Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {sortedThemes.map((theme) => {
                    const name = themeDisplayName(theme);
                    const translationsCount = (theme.translations ?? []).length;
                    const usageCount = themeUsageCount(theme, usageCounts);
                    return (
                      <tr key={theme.id} className="hover:bg-[#2a2a2a]/40">
                        <td className="px-4 py-4 text-sm font-medium text-white xl:px-6">
                          <div className="flex items-center gap-3">
                            {theme.icon && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={theme.icon}
                                alt=""
                                className="h-8 w-8 rounded object-cover"
                              />
                            )}
                            <div className="flex flex-col gap-1">
                              <span>{name}</span>
                              <span
                                className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] ${
                                  theme.isActive === false
                                    ? "bg-gray-500/15 text-gray-300"
                                    : "bg-green-500/15 text-green-300"
                                }`}
                              >
                                {theme.isActive === false
                                  ? t("common.inactive", "Inactive")
                                  : t("common.active", "Active")}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                          {theme.slug || "—"}
                        </td>
                        <td className="max-w-xs px-4 py-4 text-sm text-gray-300 xl:px-6">
                          <span className="line-clamp-2">
                            {theme.description || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                          {usageCount === null ? (
                            "—"
                          ) : (
                            <Link
                              href={expressionsForThemeHref(theme.id)}
                              className="font-medium text-foreground-50 hover:underline"
                              aria-label={t(
                                "expressionThemes.table.viewExpressionsForTheme",
                                "View expressions in {name}",
                              ).replace("{name}", name)}
                            >
                              {usageCount.toLocaleString()}
                            </Link>
                          )}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                          <button
                            type="button"
                            onClick={() => setTranslatingThemeId(theme.id)}
                            className="inline-flex items-center gap-2 text-foreground-50 hover:underline"
                            aria-label={t(
                              "expressionThemes.table.manageTranslations",
                              "Manage translations for {name}",
                            ).replace("{name}", name)}
                          >
                            <Languages className="h-4 w-4" />
                            {translationsCount}
                          </button>
                        </td>
                        <td className="px-4 py-4 xl:px-6">
                          <div className="flex justify-end gap-2">
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() =>
                                  setFormState({ mode: "edit", theme })
                                }
                                className="secondary-btn flex items-center gap-2 !px-3 !py-2"
                                aria-label={`${t("common.edit", "Edit")} ${name}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeletingTheme(theme)}
                                className="secondary-btn flex items-center gap-2 !px-3 !py-2 text-red-300"
                                aria-label={`${t("common.delete", "Delete")} ${name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 lg:hidden">
            {sortedThemes.map((theme) => {
              const name = themeDisplayName(theme);
              const translationsCount = (theme.translations ?? []).length;
              const usageCount = themeUsageCount(theme, usageCounts);
              return (
                <div
                  key={theme.id}
                  className="space-y-3 rounded-lg border border-white/10 bg-[#1E1E1E] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-medium text-white">
                        {name}
                      </h3>
                      <p className="text-xs text-gray-400">{theme.slug || "—"}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] ${
                        theme.isActive === false
                          ? "bg-gray-500/15 text-gray-300"
                          : "bg-green-500/15 text-green-300"
                      }`}
                    >
                      {theme.isActive === false
                        ? t("common.inactive", "Inactive")
                        : t("common.active", "Active")}
                    </span>
                  </div>
                  {theme.description && (
                    <p className="break-words text-xs text-gray-400">
                      {theme.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    <span>
                      {t("expressionThemes.table.expressions", "Times Used")}:{" "}
                      {usageCount === null ? (
                        "—"
                      ) : (
                        <Link
                          href={expressionsForThemeHref(theme.id)}
                          className="font-medium text-foreground-50 hover:underline"
                          aria-label={t(
                            "expressionThemes.table.viewExpressionsForTheme",
                            "View expressions in {name}",
                          ).replace("{name}", name)}
                        >
                          {usageCount.toLocaleString()}
                        </Link>
                      )}
                    </span>
                    <span>
                      {t("expressionThemes.table.translations", "Translations")}:{" "}
                      {translationsCount}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => setTranslatingThemeId(theme.id)}
                      className="secondary-btn flex items-center gap-2"
                    >
                      <Languages className="h-4 w-4" />
                      {t("expressionThemes.table.translations", "Translations")}
                    </button>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setFormState({ mode: "edit", theme })}
                        className="secondary-btn flex items-center gap-2"
                      >
                        <Pencil className="h-4 w-4" />
                        {t("common.edit", "Edit")}
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeletingTheme(theme)}
                        className="secondary-btn flex items-center gap-2 text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                        {t("common.delete", "Delete")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <ThemeFormDialog
        show={formState !== null}
        mode={formState?.mode ?? "create"}
        theme={formState?.theme}
        existingThemes={sortedThemes}
        onClose={() => setFormState(null)}
        onSaved={handleSaved}
      />

      <ThemeDeleteDialog
        show={deletingTheme !== null}
        theme={deletingTheme}
        onClose={() => setDeletingTheme(null)}
        onDeleted={handleDeleted}
      />

      <ThemeTranslationsDialog
        show={translatingTheme !== null}
        theme={translatingTheme}
        canEdit={canEdit}
        onClose={() => setTranslatingThemeId(null)}
        onThemeChange={handleThemeChange}
      />
    </div>
  );
};

export default ExpressionThemesFeature;

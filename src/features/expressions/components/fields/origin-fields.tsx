"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader, Search, X } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useDebounce } from "@/hooks/use-debounce";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  fetchAdminFolktalesList,
  fetchFolktaleDetail,
} from "@/features/folktales/api/folktales";
import { getFolktalesErrorMessage } from "@/features/folktales/api/errors";
import type { FolktaleListItem } from "@/features/folktales/model/types";
import type {
  ExpressionFormErrors,
  ExpressionFormValues,
} from "../../model/types";
import { FieldError } from "./field-error";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;
const RESULT_LIMIT = 8;

export function OriginFields({
  values,
  errors,
  updateField,
}: {
  values: ExpressionFormValues;
  errors: ExpressionFormErrors;
  updateField: <K extends keyof ExpressionFormValues>(
    key: K,
    value: ExpressionFormValues[K],
  ) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const value = values.originFolktaleId.trim();

  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<{ id: string; label: string } | null>(
    null,
  );
  const [lookedUpTitle, setLookedUpTitle] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupTick, setLookupTick] = useState(0);

  const [options, setOptions] = useState<FolktaleListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTick, setSearchTick] = useState(0);

  const debouncedQuery = useDebounce(query.trim(), DEBOUNCE_MS);
  const showPicker = !value || editing;

  // Resolve a stored/draft folktale UUID to its title without incrementing
  // the public view counter (uses the admin detail endpoint).
  useEffect(() => {
    if (!value) {
      setLookedUpTitle(null);
      setLookupError(null);
      setLookupLoading(false);
      return;
    }
    if (
      selected?.id === value ||
      lookedUpTitle?.id === value
    ) {
      setLookupLoading(false);
      setLookupError(null);
      return;
    }

    let cancelled = false;
    const token = tokenStorage.getAccessToken();
    setLookupLoading(true);
    setLookupError(null);
    fetchFolktaleDetail(token, value)
      .then((detail) => {
        if (cancelled) return;
        setLookedUpTitle({
          id: value,
          title: detail.title || detail.localTitle || value,
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLookupError(
          getFolktalesErrorMessage(
            error,
            t(
              "expressions.form.originFolktaleDetailsFailed",
              "Couldn't load the selected folktale.",
            ),
          ),
        );
      })
      .finally(() => {
        if (!cancelled) setLookupLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // `selected`/`lookedUpTitle` are checked inside; re-running on them is safe
    // because the matching-id branch returns immediately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, lookupTick]);

  useEffect(() => {
    if (!showPicker || debouncedQuery.length < MIN_QUERY_LENGTH) {
      setOptions([]);
      setSearching(false);
      setSearchError(null);
      setHasSearched(false);
      return;
    }

    let cancelled = false;
    const token = tokenStorage.getAccessToken();
    setSearching(true);
    setSearchError(null);
    setHasSearched(false);
    fetchAdminFolktalesList(
      { search: debouncedQuery, page: 1, limit: RESULT_LIMIT },
      token,
    )
      .then((page) => {
        if (cancelled) return;
        setOptions(Array.isArray(page?.items) ? page.items : []);
        setHasSearched(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setOptions([]);
        setSearchError(
          getFolktalesErrorMessage(
            error,
            t(
              "expressions.form.originFolktaleSearchFailed",
              "Couldn't search folktales. Please try again.",
            ),
          ),
        );
        setHasSearched(true);
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPicker, debouncedQuery, searchTick]);

  const selectFolktale = (folktale: FolktaleListItem) => {
    const label = folktale.title || folktale.id;
    setSelected({ id: folktale.id, label });
    setLookedUpTitle({ id: folktale.id, title: label });
    setLookupError(null);
    updateField("originFolktaleId", folktale.id);
    setQuery("");
    setOptions([]);
    setHasSearched(false);
    setEditing(false);
  };

  const clearSelection = () => {
    setSelected(null);
    setLookedUpTitle(null);
    setLookupError(null);
    updateField("originFolktaleId", "");
    setQuery("");
    setOptions([]);
    setHasSearched(false);
    setEditing(false);
  };

  const selectedLabel =
    selected?.id === value
      ? selected.label
      : lookedUpTitle?.id === value
        ? lookedUpTitle.title
        : null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-2 md:col-span-2">
        <label
          htmlFor="expression-origin-folktale"
          className="text-sm font-medium"
        >
          {t("expressions.fields.originFolktale", "Origin folktale")}
        </label>

        {value && !editing ? (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-md border border-white/15 bg-base-bg-50 px-3 py-2">
            <span className="flex min-w-0 items-center gap-2 text-sm">
              <Check size={16} className="shrink-0 text-base-green" />
              <span className="min-w-0 break-words">
                {selectedLabel ??
                  (lookupLoading
                    ? t(
                        "expressions.form.originFolktaleLoading",
                        "Loading folktale...",
                      )
                    : value)}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setQuery("");
                }}
                className="text-xs underline text-gray-300 hover:text-white"
              >
                {t("expressions.form.change", "Change")}
              </button>
              <button
                type="button"
                onClick={clearSelection}
                aria-label={t(
                  "expressions.form.clearSelection",
                  "Clear selection",
                )}
                className="text-red-300 hover:text-red-200"
              >
                <X size={14} />
              </button>
            </span>
          </div>
        ) : (
          <div className="relative">
            <input
              id="expression-origin-folktale"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(
                "expressions.form.originFolktaleSearchPlaceholder",
                "Search folktales by title or description",
              )}
              className="input pr-10"
              aria-invalid={Boolean(errors.originFolktaleId)}
              autoComplete="off"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {searching ? (
                <Loader size={16} className="animate-spin" />
              ) : (
                <Search size={16} />
              )}
            </span>
          </div>
        )}

        {value && editing && (
          <button
            type="button"
            onClick={clearSelection}
            className="flex w-fit items-center gap-1 text-xs text-red-300 hover:text-red-200"
          >
            <X size={13} />
            {t("expressions.form.clearSelection", "Clear selection")}
          </button>
        )}

        {!value && showPicker && (
          <p className="text-xs text-gray-400">
            {t(
              "expressions.form.originFolktaleHint",
              "Search and select a folktale if this expression comes from one. Optional.",
            )}
          </p>
        )}

        {lookupError && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-yellow-300">
            <span className="break-words">{lookupError}</span>
            <button
              type="button"
              onClick={() => setLookupTick((tick) => tick + 1)}
              className="underline hover:text-white"
            >
              {t("common.retry", "Retry")}
            </button>
          </div>
        )}

        {showPicker && options.length > 0 && (
          <ul
            role="listbox"
            aria-label={t("expressions.form.originFolktaleResults", "Folktales")}
            className="max-h-64 min-w-0 overflow-y-auto rounded-md border border-white/10 bg-gray-txt-100 custom-scrollbar"
          >
            {options.map((folktale) => (
              <li key={folktale.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={folktale.id === value}
                  onClick={() => selectFolktale(folktale)}
                  className="flex w-full min-w-0 flex-col gap-1 px-3 py-2 text-left text-sm hover:bg-white/5"
                >
                  <span className="break-words font-medium text-white">
                    {folktale.title}
                  </span>
                  {folktale.summary && (
                    <span className="line-clamp-2 break-words text-xs text-gray-400">
                      {folktale.summary}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {showPicker &&
          debouncedQuery.length >= MIN_QUERY_LENGTH &&
          searching &&
          options.length === 0 && (
            <p className="text-xs text-gray-400" role="status">
              {t(
                "expressions.form.originFolktaleSearching",
                "Searching folktales...",
              )}
            </p>
          )}

        {showPicker && searchError && (
          <div className="flex flex-col gap-1 rounded-md border border-base-red/40 bg-red-500/10 px-3 py-2">
            <p className="break-words text-xs text-red-300">{searchError}</p>
            <button
              type="button"
              onClick={() => setSearchTick((tick) => tick + 1)}
              className="w-fit text-xs underline text-gray-200 hover:text-white"
            >
              {t("common.retry", "Retry")}
            </button>
          </div>
        )}

        {showPicker &&
          debouncedQuery.length >= MIN_QUERY_LENGTH &&
          hasSearched &&
          !searching &&
          !searchError &&
          options.length === 0 && (
            <p className="text-xs text-gray-400">
              {t(
                "expressions.form.originFolktaleEmpty",
                "No folktales match that search.",
              )}
            </p>
          )}

        <FieldError message={errors.originFolktaleId} />
      </div>

      <div className="flex min-w-0 flex-col gap-2 md:col-span-2">
        <label htmlFor="expression-origin-note" className="text-sm font-medium">
          {t("expressions.fields.originNote", "Origin note")}
        </label>
        <textarea
          id="expression-origin-note"
          rows={2}
          value={values.originNote}
          onChange={(event) => updateField("originNote", event.target.value)}
          placeholder={t(
            "expressions.form.originNotePlaceholder",
            "This expression is from a traditional folktale",
          )}
          className="input resize-y"
        />
      </div>
    </div>
  );
}

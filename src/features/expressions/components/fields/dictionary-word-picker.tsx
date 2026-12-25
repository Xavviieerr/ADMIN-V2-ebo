"use client";

import React, { useState } from "react";
import { Check, Loader, Search, X } from "lucide-react";
import { useGetSingleWordQuery, useSearchWordsQuery } from "@/slice/requestSlice";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import { FieldError } from "./field-error";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;
const RESULT_LIMIT = 8;

type WordOption = { id: string; ota: string; gloss: string };

function formatWordLabel(word: { ota: string; efaEng?: { otaWord?: string }[] }): string {
  const gloss = (word.efaEng ?? [])
    .map((entry) => entry.otaWord)
    .filter((entry): entry is string => Boolean(entry))
    .join(", ");
  return gloss ? `${word.ota} — ${gloss}` : word.ota;
}

/**
 * Searchable dictionary word picker for linking an expression word to a real
 * dictionary entry. Stores only the selected word's UUID.
 */
export function DictionaryWordPicker({
  id,
  value,
  selectedWord,
  onChange,
  onAddManual,
  error,
}: {
  id: string;
  value: string;
  selectedWord?: string;
  onChange: (selection: { id: string; word: string } | null) => void;
  onAddManual?: () => void;
  error?: string;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(!value);
  const [selected, setSelected] = useState<{ id: string; label: string } | null>(
    null,
  );
  const debounced = useDebounce(query.trim(), DEBOUNCE_MS);

  const { data: detailData } = useGetSingleWordQuery(
    { id: value },
    { skip: !value },
  );
  const resolvedDetail = detailData?.data;
  const resolvedLabel =
    resolvedDetail && resolvedDetail.id === value
      ? formatWordLabel(resolvedDetail)
      : null;
  const selectedLabel =
    selected && selected.id === value
      ? selected.label
      : resolvedLabel || selectedWord || value;

  const showPicker = !value || editing;
  const shouldSearch = showPicker && debounced.length >= MIN_QUERY_LENGTH;

  const {
    data,
    isFetching,
    isSuccess,
    isError,
    error: searchError,
    refetch,
  } = useSearchWordsQuery(
    { q: debounced, limit: RESULT_LIMIT },
    { skip: !shouldSearch },
  );

  const options: WordOption[] = (data?.data?.data ?? []).map((word) => ({
    id: word.id,
    ota: word.ota,
    gloss: (word.efaEng ?? [])
      .map((entry) => entry.otaWord)
      .filter((entry): entry is string => Boolean(entry))
      .join(", "),
  }));

  const select = (option: WordOption) => {
    const label = option.gloss ? `${option.ota} — ${option.gloss}` : option.ota;
    setSelected({ id: option.id, label });
    onChange({ id: option.id, word: option.ota });
    setQuery("");
    setEditing(false);
  };

  const clear = () => {
    setSelected(null);
    onChange(null);
    setQuery("");
    setEditing(true);
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {value && !showPicker ? (
        <div className="flex min-w-0 items-center justify-between gap-2 rounded-md border border-white/15 bg-base-bg-50 px-3 py-2">
          <span className="flex min-w-0 items-center gap-2 text-xs">
            <Check size={14} className="shrink-0 text-base-green" />
            <span className="min-w-0 break-words">{selectedLabel}</span>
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
              onClick={clear}
              aria-label={t("expressions.form.clearSelection", "Clear selection")}
              className="text-red-300 hover:text-red-200"
            >
              <X size={14} />
            </button>
          </span>
        </div>
      ) : (
        <div className="relative">
          <input
            id={id}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(
              "expressions.form.linkedWordPlaceholder",
              "Search dictionary words...",
            )}
            aria-invalid={Boolean(error)}
            className="input pr-10"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {shouldSearch && isFetching ? (
              <Loader size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
          </span>
        </div>
      )}

      {value && showPicker && (
        <button
          type="button"
          onClick={clear}
          className="flex w-fit items-center gap-1 text-xs text-red-300 hover:text-red-200"
        >
          <X size={13} />
          {t("expressions.form.clearSelection", "Clear selection")}
        </button>
      )}

      {shouldSearch && options.length > 0 && (
        <ul
          role="listbox"
          aria-label={t("expressions.form.dictionaryWordResults", "Dictionary words")}
          className="max-h-56 min-w-0 overflow-y-auto rounded-md border border-white/10 bg-gray-txt-100 custom-scrollbar"
        >
          {options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                role="option"
                aria-selected={option.id === value}
                onClick={() => select(option)}
                className="flex w-full flex-col gap-0.5 px-3 py-2 text-left text-sm hover:bg-white/5"
              >
                <span className="break-words font-medium text-white">
                  {option.ota}
                </span>
                {option.gloss && (
                  <span className="break-words text-xs text-gray-400">
                    {option.gloss}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {shouldSearch && isFetching && options.length === 0 && (
        <p className="text-xs text-gray-400" role="status">
          {t("expressions.form.linkedWordSearching", "Searching the dictionary...")}
        </p>
      )}

      {shouldSearch && isError && (
        <div className="flex flex-col gap-1 rounded-md border border-base-red/40 bg-red-500/10 px-3 py-2">
          <p className="text-xs text-red-300">
            {t(
              "expressions.form.linkedWordSearchFailed",
              "The dictionary search could not be completed.",
            )}
          </p>
          <p className="break-words text-xs text-gray-400">
            {getErrorMessage(
              searchError,
              t(
                "expressions.form.linkedWordSearchFailedHint",
                "Check your connection, then try again.",
              ),
            )}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="w-fit text-xs underline text-gray-200 hover:text-white"
          >
            {t("common.retry", "Retry")}
          </button>
        </div>
      )}

      {shouldSearch &&
        isSuccess &&
        !isFetching &&
        !isError &&
        options.length === 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/10 bg-white/[0.02] px-3 py-2">
            <p className="text-xs text-gray-400">
              {t(
                "expressions.form.linkedWordEmpty",
                "No dictionary words match that search.",
              )}
            </p>
            {onAddManual && (
              <button
                type="button"
                onClick={onAddManual}
                className="text-xs font-medium text-foreground-50 underline hover:text-white"
              >
                {t("expressions.form.addWordManually", "Add word manually")}
              </button>
            )}
          </div>
        )}

      <FieldError message={error} />
    </div>
  );
}

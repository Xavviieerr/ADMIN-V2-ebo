"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Loader, Search, X } from "lucide-react";
import { useSearchWordsQuery } from "@/slice/requestSlice";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { getErrorMessage } from "@/utils/errorHandler";
import FormFieldError from "./FormFieldError";

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;

type WordOption = { id: string; ota: string; gloss: string };

/**
 * Glossary terms must point at a real dictionary entry: the API validates
 * `linkedWordId` as a UUID. This picker is the only way to set that value, so
 * a free-text definition can never reach the API by mistake.
 *
 * The lookup is declarative (rather than a lazy trigger fired from an effect)
 * so the picker can tell "still searching", "no matches" and "the request
 * failed" apart. Swallowing errors made every failure look like "no matches".
 */
export default function GlossaryWordPicker({
  value,
  label,
  onChange,
  error,
}: {
  value: string;
  label: string;
  onChange: (word: { id: string; label: string } | null) => void;
  error?: string;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [query, setQuery] = useState("");
  const [picking, setPicking] = useState(!value);
  const debounced = useDebounce(query.trim(), DEBOUNCE_MS);

  const shouldSearch = picking && debounced.length >= MIN_QUERY_LENGTH;

  const { data, isFetching, isSuccess, isError, error: searchError, refetch } =
    useSearchWordsQuery(
      { q: debounced, limit: 8 },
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

  const searchFailed = isError;

  const select = (option: WordOption) => {
    onChange({
      id: option.id,
      label: option.gloss ? `${option.ota} — ${option.gloss}` : option.ota,
    });
    setQuery("");
    setPicking(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm">
        {t("folktales.form.glossaryWord", "Dictionary word *")}
      </span>

      {value && !picking ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-white/15 bg-base-bg-50 px-3 py-2">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            <Check size={16} className="shrink-0 text-base-green" />
            <span className="truncate">{label || value}</span>
          </span>
          <button
            type="button"
            onClick={() => setPicking(true)}
            className="shrink-0 text-xs underline text-gray-300 hover:text-white"
          >
            {t("folktales.form.changeWord", "Change")}
          </button>
        </div>
      ) : (
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(
              "folktales.form.glossaryWordPlaceholder",
              "Search the dictionary, e.g. Ogbanje",
            )}
            aria-invalid={Boolean(error)}
            className="input pr-10"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {isFetching ? (
              <Loader size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
          </span>
        </div>
      )}

      {picking && value && (
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setPicking(true);
          }}
          className="flex w-fit items-center gap-1 text-xs text-red-300 hover:text-red-200"
        >
          <X size={13} /> {t("folktales.form.clearWord", "Clear selection")}
        </button>
      )}

      {picking && options.length > 0 && (
        <ul
          role="listbox"
          className="max-h-56 overflow-y-auto rounded-md border border-white/10 bg-gray-txt-100"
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
                <span className="font-medium text-white">{option.ota}</span>
                {option.gloss && (
                  <span className="text-xs text-gray-400">{option.gloss}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {shouldSearch && isFetching && options.length === 0 && (
        <p className="text-xs text-gray-400" role="status">
          {t("folktales.form.glossaryWordSearching", "Searching the dictionary…")}
        </p>
      )}

      {searchFailed && (
        <div className="flex flex-col gap-1 rounded-md border border-base-red/40 bg-red-500/10 px-3 py-2">
          <p className="text-xs text-red-300">
            {t(
              "folktales.form.glossaryWordSearchFailed",
              "The dictionary search could not be completed.",
            )}
          </p>
          <p className="text-xs text-gray-400 break-words">
            {getErrorMessage(
              searchError,
              t(
                "folktales.form.glossaryWordSearchFailedHint",
                "Check your connection, then try again. If it keeps failing, open the dictionary to confirm you have access to words.",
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

      {shouldSearch && isSuccess && !isFetching && options.length === 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-xs text-gray-400">
            {t(
              "folktales.form.glossaryWordEmpty",
              "No dictionary word matches that search.",
            )}
          </p>
          <Link
            href={`/guonopedia/dictionary?search=${encodeURIComponent(debounced)}`}
            target="_blank"
            className="w-fit text-xs underline text-gray-300 hover:text-white"
          >
            {t(
              "folktales.form.glossaryWordOpenDictionary",
              "Search the full dictionary",
            )}
          </Link>
        </div>
      )}

      <p className="text-xs text-gray-400 leading-relaxed">
        {t(
          "folktales.form.glossaryWordHint",
          "Readers see this word's dictionary meaning in the glossary popover. If the word is missing, add it to the dictionary first.",
        )}
      </p>
      <FormFieldError message={error} />
    </div>
  );
}

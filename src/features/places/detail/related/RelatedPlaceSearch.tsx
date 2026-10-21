"use client";

import React from "react";
import { Plus, X } from "lucide-react";
import { BaseInput, PermissionGate } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { RelatedController } from "./useRelatedPlaces";

/** Permission-gated search + note composer for adding a related place. */
const RelatedPlaceSearch = ({ controller }: { controller: RelatedController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    query,
    setQuery,
    results,
    setResults,
    searching,
    note,
    setNote,
    selected,
    setSelected,
    busy,
    handleAdd,
    clearSearch,
  } = controller;

  return (
    <PermissionGate permission="edit_place">
      <div className="flex flex-col md:px-8 px-4 py-6 gap-4 bg-gray-txt-100 rounded-md w-full">
        <div className="flex items-center gap-3 text-base font-medium">
          <div className="h-3 w-3 rounded-full bg-yellow-600" />
          <h2>{t("places.actions.addRelated", "Add related place")}</h2>
        </div>

        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="related-search">
            {t("places.actions.addRelatedTitle", "Add Related Place")}
          </label>
          <div className="relative">
            <input
              id="related-search"
              type="search"
              placeholder={t("places.actions.addRelatedPh", "Search places by name")}
              value={selected ? selected.name : query}
              onChange={(e) => {
                setSelected(null);
                setQuery(e.target.value);
              }}
              className="input pr-10"
            />
            {(query || selected) && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label={t("common.clearSearch", "Clear search")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {searching && (
            <p className="text-xs text-gray-400">{t("common.searching", "Searching")}</p>
          )}
          {!selected && results.length > 0 && (
            <ul className="flex flex-col rounded-lg overflow-hidden border border-white/10 bg-secondary-bg max-h-56 overflow-y-auto custom-scrollbar">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected({ id: item.id, name: item.name });
                      setResults([]);
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-txt-100 capitalize"
                  >
                    {item.name}
                    <span className="text-xs text-gray-400 ml-2">({item.type})</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {selected && (
          <div className="flex flex-col gap-2 w-full">
            <BaseInput
              label={t("places.actions.noteLabel", "Note (optional)")}
              placeholder={t("places.actions.notePh", "Why are these places related?")}
              value={note}
              setValue={(v) => setNote(v as string)}
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={busy}
              className="secondary-btn w-fit self-end flex items-center gap-2 disabled:opacity-50"
            >
              <Plus size={16} />
              {t("places.actions.addRelated", "Add related place")}
            </button>
          </div>
        )}
      </div>
    </PermissionGate>
  );
};

export default RelatedPlaceSearch;

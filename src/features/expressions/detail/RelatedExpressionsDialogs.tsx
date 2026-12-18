"use client";

import React, { useEffect, useRef, useState } from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { Loader, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useDebounce } from "@/hooks/use-debounce";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  addRelatedExpression,
  fetchExpressionDetail,
  fetchExpressionsList,
} from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import {
  RELATION_TYPES,
  RELATION_TYPE_LABEL_KEYS,
  type RelationType,
} from "../model/constants";
import type { ExpressionDetail, ExpressionListItem } from "../model/types";
import { ExpressionStatusBadge } from "../components/ExpressionBadges";

const AddRelatedExpressionDialog = ({
  show,
  onClose,
  expressionId,
  existingRelations,
  onUpdated,
}: {
  show: boolean;
  onClose: () => void;
  expressionId: string;
  existingRelations: string[];
  onUpdated: (next: ExpressionDetail) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [searchTerm, setSearchTerm] = useState("");
  const trimmedSearch = searchTerm.trim();
  const debouncedSearch = useDebounce(trimmedSearch, 400);
  const [results, setResults] = useState<ExpressionListItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [relationType, setRelationType] = useState<RelationType>("related");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const tRef = useRef(t);
  tRef.current = t;
  const existingRelationsRef = useRef(existingRelations);
  existingRelationsRef.current = existingRelations;
  const requestSeqRef = useRef(0);

  useEffect(() => {
    // Reset on both open and close so reopening never fires a search with a
    // stale debounced term from the previous session.
    requestSeqRef.current += 1;
    setSearchTerm("");
    setResults([]);
    setSearchError(null);
    setSearching(false);
    setSelectedId("");
    setRelationType("related");
    setNote("");
  }, [show]);

  // Only the latest settled query may update state. Existing relation IDs and
  // the translation function are read through refs so new array/function
  // identities on parent re-render cannot restart this effect and loop.
  useEffect(() => {
    if (!show) {
      requestSeqRef.current += 1;
      setSearching(false);
      return;
    }
    // Input is still being typed; invalidate any older request and wait for
    // the debounced value to catch up before firing a new search.
    if (trimmedSearch !== debouncedSearch) {
      requestSeqRef.current += 1;
      setSearching(false);
      if (!trimmedSearch) {
        setResults([]);
        setSearchError(null);
      }
      return;
    }
    const requestSeq = ++requestSeqRef.current;
    if (!debouncedSearch) {
      setSearching(false);
      setResults([]);
      setSearchError(null);
      return;
    }

    const token = tokenStorage.getAccessToken();
    setSearching(true);
    setSearchError(null);
    fetchExpressionsList(
      { page: 1, limit: 8, search: debouncedSearch },
      token,
    )
      .then((page) => {
        if (requestSeq !== requestSeqRef.current) return;
        const excluded = existingRelationsRef.current;
        setResults(
          page.items.filter(
            (item) => item.id !== expressionId && !excluded.includes(item.id),
          ),
        );
      })
      .catch((error) => {
        if (requestSeq !== requestSeqRef.current) return;
        setResults([]);
        setSearchError(
          getExpressionsErrorMessage(
            error,
            tRef.current(
              "expressions.related.searchFailed",
              "Couldn't load expressions.",
            ),
          ),
        );
      })
      .finally(() => {
        if (requestSeq === requestSeqRef.current) setSearching(false);
      });
  }, [debouncedSearch, trimmedSearch, show, expressionId]);

  const handleAdd = async () => {
    if (!selectedId) {
      toast.error(t("expressions.related.required", "Select an expression and relation type."));
      return;
    }
    setSaving(true);
    const token = tokenStorage.getAccessToken();
    try {
      await addRelatedExpression(
        expressionId,
        { relatedExpressionId: selectedId, relationType, note: note.trim() },
        token,
      );
      try {
        const fresh = await fetchExpressionDetail(expressionId, token);
        if (fresh?.id) onUpdated(fresh);
      } catch {
        // The mutation succeeded; the page will refresh on next navigation.
      }
      toast.success(
        t("expressions.related.addSuccess", "Related expression added."),
      );
      onClose();
    } catch (error) {
      toast.error(
        getExpressionsErrorMessage(
          error,
          t(
            "expressions.related.addFailed",
            "Couldn't add related expression. Please try again.",
          ),
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <ModalLayout size="3xl" onClose={saving ? undefined : onClose}>
      <div className="flex flex-col w-full gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold md:text-2xl">
              {t("expressions.related.addTitle", "Add related expression")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-white disabled:opacity-50"
            aria-label={t("common.close", "Close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative w-full">
          <label htmlFor="related-expression-search" className="sr-only">
            {t("expressions.related.searchPlaceholder", "Search expressions")}
          </label>
          <input
            id="related-expression-search"
            type="search"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setSelectedId("");
            }}
            placeholder={t(
              "expressions.related.searchPlaceholder",
              "Search expressions",
            )}
            className="input pl-10"
          />
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          />
        </div>

        <div className="flex flex-col gap-2 max-h-64 overflow-y-auto custom-scrollbar min-h-16">
          {searching && (
            <p className="flex items-center gap-2 text-sm text-gray-400 py-2">
              <Loader className="h-4 w-4 animate-spin" />
              {t("expressions.related.searching", "Searching...")}
            </p>
          )}
          {!searching && searchError && (
            <p className="text-sm text-red-400 py-2">{searchError}</p>
          )}
          {!searching && !searchError && debouncedSearch && results.length === 0 && (
            <p className="text-sm text-gray-400 py-2">
              {t("expressions.related.noResults", "No matching expressions found")}
            </p>
          )}
          {results.map((item) => {
            const selected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={selected}
                disabled={searching}
                className={`flex flex-col gap-1 rounded-lg border px-4 py-3 text-left transition-colors ${
                  selected
                    ? "border-foreground-50 bg-foreground-50/10"
                    : "border-white/10 bg-white/5 hover:border-white/25"
                } ${searching ? "opacity-50" : ""}`}
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <span className="min-w-0 break-words text-sm font-medium text-white">
                    {item.text}
                  </span>
                  <span className="shrink-0">
                    <ExpressionStatusBadge status={item.status} />
                  </span>
                </div>
                {item.meaning && (
                  <span className="break-words text-xs text-gray-400">
                    {item.meaning}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            <span>{t("expressions.related.relationType", "Relation type")}</span>
            <select
              className="input"
              value={relationType}
              onChange={(event) =>
                setRelationType(event.target.value as RelationType)
              }
            >
              {RELATION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(RELATION_TYPE_LABEL_KEYS[type], type)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm sm:col-span-2">
            <span>{t("expressions.related.note", "Note (optional)")}</span>
            <textarea
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={t(
                "expressions.related.notePlaceholder",
                "Add a note about how these expressions are connected",
              )}
              className="input resize-y"
            />
          </label>
        </div>

        <div className="flex items-center gap-3 max-sm:flex-col">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleAdd}
            disabled={saving || !selectedId}
            className="primary-btn w-full flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader className="h-4 w-4 animate-spin" /> : <Plus size={16} />}
            {t("expressions.related.addButton", "Add relation")}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default AddRelatedExpressionDialog;

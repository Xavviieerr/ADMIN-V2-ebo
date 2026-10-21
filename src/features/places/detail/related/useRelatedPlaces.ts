"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useDebounce } from "@/hooks/use-debounce";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import type { RelatedPlaceEntry } from "../../model/types";
import {
  addRelatedPlace,
  fetchPlacesList,
  fetchSinglePlace,
  removeRelatedPlace,
} from "../../api/places";
import { getPlaceErrorMessage, PlaceApiError } from "../../api/errors";

export type RelatedSearchResult = { id: string; name: string; type: string };
export type RelatedSelection = { id: string; name: string };

/**
 * Related-places manager state for one place.
 *
 * Verified semantics encoded here:
 * - POST creates a BIDIRECTIONAL pair (mirror row on the target).
 * - Duplicate POST → 409 (treated as already-related info, not an error).
 * - DELETE takes the related PLACE id and 204s even on no-ops, so every
 *   mutation re-fetches detail and verifies the resulting state.
 */
export function useRelatedPlaces(placeId: string, initial: RelatedPlaceEntry[]) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [relations, setRelations] = useState<RelatedPlaceEntry[]>(initial);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RelatedSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<RelatedSelection | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<RelatedPlaceEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const debouncedQuery = useDebounce(query.trim(), 400);
  const searchRef = useRef(0);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    const runId = ++searchRef.current;
    setSearching(true);
    fetchPlacesList({ search: debouncedQuery, limit: 6 }, tokenStorage.getAccessToken())
      .then((page) => {
        if (searchRef.current !== runId) return;
        setResults(
          (page.items ?? [])
            .filter((item) => item.id !== placeId)
            .map((item) => ({ id: item.id, name: item.name, type: item.type })),
        );
      })
      .catch(() => {
        if (searchRef.current !== runId) return;
        setResults([]);
      })
      .finally(() => {
        if (searchRef.current !== runId) return;
        setSearching(false);
      });
  }, [debouncedQuery, placeId]);

  const refreshFromServer = async () => {
    const fresh = await fetchSinglePlace(tokenStorage.getAccessToken(), placeId);
    setRelations(fresh.relatedPlaces ?? []);
    router.refresh();
    return fresh.relatedPlaces ?? [];
  };

  const handleAdd = async () => {
    if (!selected || busy) return;
    setError("");
    setBusy(true);
    try {
      await addRelatedPlace(
        placeId,
        selected.id,
        note.trim() || undefined,
        tokenStorage.getAccessToken(),
      );
      const verified = await refreshFromServer();
      if (verified.some((r) => r.relatedPlaceId === selected.id)) {
        toast.success(t("places.actions.relatedAdded", "Related place added"));
      } else {
        // Server accepted but state unverified — surface, don't fake success.
        setError(t("places.actions.relatedAddFailed", "Failed to add related place"));
        return;
      }
      setSelected(null);
      setQuery("");
      setResults([]);
      setNote("");
    } catch (err) {
      if (err instanceof PlaceApiError && err.isConflict) {
        toast.message(t("places.actions.alreadyRelated", "These places are already related"));
        try {
          await refreshFromServer();
        } catch {
          // keep current list on refresh failure
        }
        return;
      }
      const msg = getPlaceErrorMessage(
        err,
        t("places.actions.relatedAddFailed", "Failed to add related place"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!confirmRemove || busy) return;
    setError("");
    setBusy(true);
    try {
      await removeRelatedPlace(
        placeId,
        confirmRemove.relatedPlaceId,
        tokenStorage.getAccessToken(),
      );
      const verified = await refreshFromServer();
      if (verified.some((r) => r.relatedPlaceId === confirmRemove.relatedPlaceId)) {
        setError(t("places.actions.relatedRemoveFailed", "Failed to remove related place"));
        return;
      }
      toast.success(t("places.actions.relatedRemoved", "Related place removed"));
      setConfirmRemove(null);
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.actions.relatedRemoveFailed", "Failed to remove related place"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const clearSearch = () => {
    setQuery("");
    setSelected(null);
    setResults([]);
  };

  return {
    relations,
    query,
    setQuery,
    results,
    setResults,
    searching,
    note,
    setNote,
    selected,
    setSelected,
    confirmRemove,
    setConfirmRemove,
    busy,
    error,
    clearError: () => setError(""),
    clearSearch,
    handleAdd,
    handleRemove,
  };
}

export type RelatedController = ReturnType<typeof useRelatedPlaces>;

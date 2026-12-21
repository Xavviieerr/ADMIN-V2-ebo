"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  draftStorageKey,
  loadDurableDraft,
  parseDraftEnvelope,
  removeDurableDraft,
  resolveDraftOwnerId,
  saveDurableDraft,
  type DraftSaveResult,
} from "./durable-draft";

const DEFAULT_DEBOUNCE_MS = 500;

export type DraftStorageError =
  | "quota"
  | "corrupt"
  | "unavailable"
  | "unknown";

export type PendingDraft<T> = {
  data: T;
  updatedAt: number | null;
  source: "saved" | "other-tab";
};

export type UseDurableDraftOptions<T> = {
  moduleName: string;
  normalize: (raw: unknown) => T | null;
  values: T;
  isEmpty: (values: T) => boolean;
  applyDraft: (data: T) => void;
  debounceMs?: number;
};

/**
 * Durable same-device draft state for a create wizard.
 *
 * - Loads an existing user-scoped draft on mount and holds it as a pending
 *   prompt so the form can ask before overwriting what is on screen.
 * - Debounces writes, never stores empty drafts, and flushes on page hide,
 *   visibility change, unmount and explicit stage changes.
 * - Listens for storage events from other tabs and surfaces their draft as a
 *   pending prompt as well.
 */
export function useDurableDraft<T>(options: UseDurableDraftOptions<T>) {
  const { moduleName, values, debounceMs = DEFAULT_DEBOUNCE_MS } = options;

  const [hydrated, setHydrated] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<PendingDraft<T> | null>(null);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [storageError, setStorageError] =
    useState<DraftStorageError | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  const ownerRef = useRef<string | null>(null);
  const hydratedRef = useRef(false);
  const pendingRef = useRef<PendingDraft<T> | null>(null);
  const valuesRef = useRef(values);
  const mountedRef = useRef(true);
  const clearedRef = useRef(false);
  const normalizeRef = useRef(options.normalize);
  const isEmptyRef = useRef(options.isEmpty);
  const applyDraftRef = useRef(options.applyDraft);

  valuesRef.current = values;
  pendingRef.current = pendingDraft;
  hydratedRef.current = hydrated;
  normalizeRef.current = options.normalize;
  isEmptyRef.current = options.isEmpty;
  applyDraftRef.current = options.applyDraft;

  const handleSaveResult = useCallback((result: DraftSaveResult) => {
    if (result.ok) {
      clearedRef.current = false;
      if (mountedRef.current) {
        setLastSavedAt(Date.now());
        setStorageError(null);
      }
      return;
    }
    if (mountedRef.current) {
      setStorageError(result.reason === "quota" ? "quota" : result.reason);
    }
  }, []);

  const flushDraft = useCallback(() => {
    if (!hydratedRef.current) return;
    const ownerId = ownerRef.current;
    if (!ownerId) return;
    if (pendingRef.current) return;
    if (clearedRef.current) return;
    const current = valuesRef.current;
    if (isEmptyRef.current(current)) return;
    const result = saveDurableDraft(moduleName, ownerId, current);
    handleSaveResult(result);
  }, [handleSaveResult, moduleName]);

  const persistDraft = useCallback(() => {
    flushDraft();
  }, [flushDraft]);

  // Resolve the owner and read any existing durable draft on mount.
  useEffect(() => {
    let cancelled = false;
    const ownerId = resolveDraftOwnerId();
    ownerRef.current = ownerId;

    if (!ownerId) {
      setHydrated(true);
      return () => {
        cancelled = true;
      };
    }

    const result = loadDurableDraft(
      moduleName,
      ownerId,
      normalizeRef.current,
    );
    if (cancelled) return;

    if (result.status === "loaded") {
      setPendingDraft({
        data: result.data,
        updatedAt: result.updatedAt,
        source: "saved",
      });
      setLastSavedAt(result.updatedAt);
    } else if (result.status === "corrupt") {
      setStorageError("corrupt");
    } else if (result.status === "unavailable") {
      setStorageError("unavailable");
    }
    setHydrated(true);

    return () => {
      cancelled = true;
    };
  }, [moduleName]);

  // Debounced auto-save; skip while a recovery prompt is pending.
  useEffect(() => {
    if (!hydrated) return;
    const ownerId = ownerRef.current;
    if (!ownerId) return;
    if (pendingDraft) return;

    if (isEmptyRef.current(values)) {
      if (!clearedRef.current) {
        removeDurableDraft(moduleName, ownerId);
        setLastSavedAt(null);
      }
      return;
    }

    clearedRef.current = false;
    const timer = window.setTimeout(() => {
      const current = valuesRef.current;
      if (isEmptyRef.current(current)) return;
      if (pendingRef.current) return;
      const result = saveDurableDraft(moduleName, ownerId, current);
      handleSaveResult(result);
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [values, hydrated, pendingDraft, moduleName, debounceMs, handleSaveResult]);

  // Flush on page hide / unload / hidden tab and unmount.
  useEffect(() => {
    mountedRef.current = true;

    const onFlush = () => flushDraft();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushDraft();
    };
    const onStorage = (event: StorageEvent) => {
      const ownerId = ownerRef.current;
      if (!ownerId) return;
      if (event.storageArea && event.storageArea !== window.localStorage) return;
      if (event.key !== draftStorageKey(moduleName, ownerId)) return;
      if (!event.newValue) return;
      const parsed = parseDraftEnvelope(
        event.newValue,
        normalizeRef.current,
      );
      if (parsed.status !== "loaded") return;
      setPendingDraft({
        data: parsed.data,
        updatedAt: parsed.updatedAt,
        source: "other-tab",
      });
    };

    window.addEventListener("pagehide", onFlush);
    window.addEventListener("beforeunload", onFlush);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("pagehide", onFlush);
      window.removeEventListener("beforeunload", onFlush);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("storage", onStorage);
      mountedRef.current = false;
      flushDraft();
    };
  }, [flushDraft, moduleName]);

  const acceptPendingDraft = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    clearedRef.current = false;
    pendingRef.current = null;
    applyDraftRef.current(pending.data);
    setPendingDraft(null);
    setRestoredDraft(true);
  }, []);

  const discardPendingDraft = useCallback(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;
    if (pending.source === "saved") {
      const ownerId = ownerRef.current;
      if (ownerId) removeDurableDraft(moduleName, ownerId);
      clearedRef.current = true;
      setLastSavedAt(null);
    }
    setPendingDraft(null);
  }, [moduleName]);

  const clearDraft = useCallback(() => {
    const ownerId = ownerRef.current;
    clearedRef.current = true;
    pendingRef.current = null;
    if (ownerId) removeDurableDraft(moduleName, ownerId);
    setPendingDraft(null);
    setRestoredDraft(false);
    setLastSavedAt(null);
  }, [moduleName]);

  const dismissRestoredDraft = useCallback(() => setRestoredDraft(false), []);
  const dismissStorageError = useCallback(() => setStorageError(null), []);

  return useMemo(
    () => ({
      hydrated,
      pendingDraft,
      restoredDraft,
      storageError,
      lastSavedAt,
      acceptPendingDraft,
      discardPendingDraft,
      dismissRestoredDraft,
      dismissStorageError,
      persistDraft,
      clearDraft,
    }),
    [
      hydrated,
      pendingDraft,
      restoredDraft,
      storageError,
      lastSavedAt,
      acceptPendingDraft,
      discardPendingDraft,
      dismissRestoredDraft,
      dismissStorageError,
      persistDraft,
      clearDraft,
    ],
  );
}

export type DurableDraftController<T> = ReturnType<typeof useDurableDraft<T>>;

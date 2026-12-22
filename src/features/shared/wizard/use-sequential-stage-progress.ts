"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  defaultLocalStorage,
  resolveDraftOwnerId,
} from "@/features/shared/drafts/durable-draft";

const PROGRESS_KEY_PREFIX = "guono-admin:create-progress";
const PROGRESS_SCHEMA_VERSION = 1;

function progressStorageKey(moduleName: string, ownerId: string): string {
  return `${PROGRESS_KEY_PREFIX}:v${PROGRESS_SCHEMA_VERSION}:${encodeURIComponent(
    moduleName,
  )}:${encodeURIComponent(ownerId)}`;
}

function readStoredStages<TStage extends string>(
  moduleName: string,
  ownerId: string | null,
  allowedStages: readonly TStage[],
): Set<TStage> {
  const storage = defaultLocalStorage();
  if (!storage || !ownerId) return new Set();
  try {
    const raw = storage.getItem(progressStorageKey(moduleName, ownerId));
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return new Set();
    }
    const record = parsed as { version?: unknown; stages?: unknown };
    if (record.version !== PROGRESS_SCHEMA_VERSION) return new Set();
    if (!Array.isArray(record.stages)) return new Set();
    const allowed = new Set<string>(allowedStages);
    return new Set(
      record.stages.filter(
        (stage): stage is TStage =>
          typeof stage === "string" && allowed.has(stage),
      ),
    );
  } catch {
    return new Set();
  }
}

function writeStoredStages(
  moduleName: string,
  ownerId: string | null,
  stages: Iterable<string>,
): void {
  const storage = defaultLocalStorage();
  if (!storage || !ownerId) return;
  const key = progressStorageKey(moduleName, ownerId);
  try {
    const list = Array.from(stages);
    if (list.length === 0) {
      storage.removeItem(key);
      return;
    }
    storage.setItem(
      key,
      JSON.stringify({
        version: PROGRESS_SCHEMA_VERSION,
        stages: list,
      }),
    );
  } catch {
    // Progress persistence is best-effort, like draft storage.
  }
}

function removeStoredStages(
  moduleName: string,
  ownerId: string | null,
): void {
  const storage = defaultLocalStorage();
  if (!storage || !ownerId) return;
  try {
    storage.removeItem(progressStorageKey(moduleName, ownerId));
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Tracks which sequential stages have been explicitly passed or skipped, and
 * which stages have had a failed validation attempt.
 *
 * Progress is persisted alongside the durable draft so a refreshed/reopened
 * wizard keeps its green checks and currently unlocked step. Passing a stage
 * only happens through an explicit Save & next or Skip action.
 */
export function useSequentialStageProgress<TStage extends string>({
  stages,
  moduleName,
  hydrated,
  hasPendingDraft,
}: {
  stages: readonly TStage[];
  moduleName: string;
  hydrated: boolean;
  hasPendingDraft: boolean;
}) {
  const [passedStages, setPassedStages] = useState<Set<TStage>>(
    () => new Set(),
  );
  const [attemptedStages, setAttemptedStages] = useState<Set<TStage>>(
    () => new Set(),
  );
  const [progressHydrated, setProgressHydrated] = useState(false);
  const ownerRef = useRef<string | null>(null);
  const loadedRef = useRef(false);

  // Load saved progress together with draft hydration. A fresh form with no
  // pending draft clears any stale progress left behind by a removed draft.
  useEffect(() => {
    if (!hydrated || loadedRef.current) return;
    loadedRef.current = true;
    const ownerId = resolveDraftOwnerId();
    ownerRef.current = ownerId;

    if (hasPendingDraft) {
      setPassedStages(readStoredStages(moduleName, ownerId, stages));
    } else {
      removeStoredStages(moduleName, ownerId);
      setPassedStages(new Set());
    }
    setProgressHydrated(true);
  }, [hasPendingDraft, hydrated, moduleName, stages]);

  // Persist explicit passes/skips while a draft recovery prompt is not open.
  useEffect(() => {
    if (!progressHydrated || hasPendingDraft) return;
    writeStoredStages(moduleName, ownerRef.current, passedStages);
  }, [hasPendingDraft, moduleName, passedStages, progressHydrated]);

  const markStagePassed = useCallback((stage: TStage) => {
    setPassedStages((previous) => {
      if (previous.has(stage)) return previous;
      const next = new Set(previous);
      next.add(stage);
      return next;
    });
    setAttemptedStages((previous) => {
      if (!previous.has(stage)) return previous;
      const next = new Set(previous);
      next.delete(stage);
      return next;
    });
  }, []);

  const markStageFailed = useCallback((stage: TStage) => {
    setAttemptedStages((previous) => {
      if (previous.has(stage)) return previous;
      const next = new Set(previous);
      next.add(stage);
      return next;
    });
  }, []);

  /** Re-read progress from storage, e.g. after restoring a pending draft. */
  const reloadProgress = useCallback(() => {
    setPassedStages(readStoredStages(moduleName, ownerRef.current, stages));
    setAttemptedStages(new Set());
  }, [moduleName, stages]);

  const resetProgress = useCallback(() => {
    setPassedStages(new Set());
    setAttemptedStages(new Set());
    removeStoredStages(moduleName, ownerRef.current);
  }, [moduleName]);

  return {
    passedStages,
    attemptedStages,
    progressHydrated,
    markStagePassed,
    markStageFailed,
    reloadProgress,
    resetProgress,
  };
}

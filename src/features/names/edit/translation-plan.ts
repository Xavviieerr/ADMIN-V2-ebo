// Pure planning/reconciliation helpers for the unified Names edit save.
// Translations are edited locally (new rows get a local-only id); the parent
// form diffs them against the last server snapshot on "Save Changes".

import type { CreateTranslationInput } from "../api/names";
import type {
  NameFormDataType,
  NameTranslation,
  SingleName,
} from "../model/types";

const LOCAL_TRANSLATION_PREFIX = "local-translation-";

let localSequence = 0;

export type TranslationFormEntry = NameFormDataType["translations"][number];

export type ServerTranslationSnapshot = {
  id: string;
  targetLanguage: string;
  equivalentName: string;
  translatedMeaning: string;
  notes: string;
  priority: number;
  isPrimary: boolean;
};

export type TranslationOperation =
  | {
      type: "create";
      localId: string;
      input: CreateTranslationInput;
    }
  | {
      type: "update";
      id: string;
      input: CreateTranslationInput;
    };

export type TranslationPlan = {
  operations: TranslationOperation[];
  removedServerIds: string[];
};

export function createLocalTranslationId(): string {
  localSequence += 1;
  return `${LOCAL_TRANSLATION_PREFIX}${Date.now().toString(36)}-${localSequence}`;
}

export function isLocalTranslationId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith(LOCAL_TRANSLATION_PREFIX));
}

export function snapshotTranslations(
  translations: NameTranslation[] | undefined,
): ServerTranslationSnapshot[] {
  return (translations ?? []).map(snapshotFromNameTranslation);
}

export function snapshotFromNameTranslation(
  translation: NameTranslation,
): ServerTranslationSnapshot {
  return {
    id: translation.id,
    targetLanguage: translation.targetLanguage || "english",
    equivalentName: translation.equivalentName ?? "",
    translatedMeaning: translation.translatedMeaning ?? "",
    notes: translation.notes ?? "",
    priority: Number.isFinite(Number(translation.priority))
      ? Number(translation.priority)
      : 0,
    isPrimary: Boolean(translation.isPrimary),
  };
}

export function snapshotFromInput(
  id: string,
  input: CreateTranslationInput,
): ServerTranslationSnapshot {
  return {
    id,
    targetLanguage: input.targetLanguage,
    equivalentName: input.equivalentName,
    translatedMeaning: input.translatedMeaning,
    notes: input.notes,
    priority: input.priority,
    isPrimary: input.isPrimary,
  };
}

export function upsertTranslationSnapshot(
  snapshot: ServerTranslationSnapshot[],
  entry: ServerTranslationSnapshot,
): ServerTranslationSnapshot[] {
  const exists = snapshot.some((item) => item.id === entry.id);
  if (!exists) return [...snapshot, entry];
  return snapshot.map((item) => (item.id === entry.id ? entry : item));
}

export function planTranslationChanges(
  entries: TranslationFormEntry[],
  snapshot: ServerTranslationSnapshot[],
): TranslationPlan {
  const byId = new Map(snapshot.map((item) => [item.id, item]));
  const entryIds = new Set(entries.map((item) => item.id));
  const operations: TranslationOperation[] = [];

  entries.forEach((entry, index) => {
    const priority = index + 1;
    const isPrimary = index === 0;

    if (isLocalTranslationId(entry.id)) {
      operations.push({
        type: "create",
        localId: entry.id,
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: entry.translation,
          priority,
          isPrimary,
          notes: entry.notes,
        },
      });
      return;
    }

    const previous = byId.get(entry.id);
    const changed =
      !previous ||
      previous.translatedMeaning !== entry.translation ||
      previous.notes !== entry.notes ||
      previous.priority !== priority ||
      previous.isPrimary !== isPrimary;

    if (!changed) return;

    operations.push({
      type: "update",
      id: entry.id,
      input: {
        targetLanguage: previous?.targetLanguage ?? "english",
        equivalentName: previous?.equivalentName ?? "",
        translatedMeaning: entry.translation,
        priority,
        isPrimary,
        notes: entry.notes,
      },
    });
  });

  return {
    operations,
    removedServerIds: snapshot
      .filter((item) => !entryIds.has(item.id))
      .map((item) => item.id),
  };
}

export function reconcileCreatedTranslation(
  entries: TranslationFormEntry[],
  localId: string,
  created: NameTranslation,
): TranslationFormEntry[] {
  return entries.map((entry) =>
    entry.id === localId
      ? {
          id: created.id,
          translation: created.translatedMeaning,
          notes: created.notes,
        }
      : entry,
  );
}

export function reconcileUpdatedTranslation(
  entries: TranslationFormEntry[],
  id: string,
  updated: SingleName,
  fallbackInput: CreateTranslationInput,
): TranslationFormEntry[] {
  const serverMatch = (updated.translations ?? []).find(
    (item) => item.id === id,
  );

  return entries.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          translation:
            serverMatch?.translatedMeaning ?? fallbackInput.translatedMeaning,
          notes: serverMatch?.notes ?? fallbackInput.notes,
        }
      : entry,
  );
}

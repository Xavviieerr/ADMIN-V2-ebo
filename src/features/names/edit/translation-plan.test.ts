import { describe, expect, it } from "vitest";
import type { CreateTranslationInput } from "../api/names";
import type { NameTranslation, SingleName } from "../model/types";
import {
  createLocalTranslationId,
  isLocalTranslationId,
  planTranslationChanges,
  reconcileCreatedTranslation,
  reconcileUpdatedTranslation,
  snapshotFromInput,
  snapshotFromNameTranslation,
  snapshotTranslations,
  upsertTranslationSnapshot,
  type ServerTranslationSnapshot,
  type TranslationFormEntry,
} from "./translation-plan";

const serverTranslation = (
  overrides: Partial<NameTranslation> = {},
): NameTranslation => ({
  id: "tr-1",
  nameId: "name-1",
  targetLanguage: "english",
  translatedMeaning: "Grace",
  equivalentName: "",
  priority: 1,
  isPrimary: true,
  notes: "common",
  createdById: "user-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  rowVersion: 1,
  ...overrides,
});

const snapshot: ServerTranslationSnapshot[] = [
  {
    id: "tr-1",
    targetLanguage: "english",
    equivalentName: "",
    translatedMeaning: "Grace",
    notes: "common",
    priority: 1,
    isPrimary: true,
  },
  {
    id: "tr-2",
    targetLanguage: "english",
    equivalentName: "",
    translatedMeaning: "Favour",
    notes: "",
    priority: 2,
    isPrimary: false,
  },
];

describe("translation-plan ids and snapshots", () => {
  it("creates unique local ids that are detected as local", () => {
    const first = createLocalTranslationId();
    const second = createLocalTranslationId();
    expect(first).not.toBe(second);
    expect(isLocalTranslationId(first)).toBe(true);
    expect(isLocalTranslationId("tr-1")).toBe(false);
    expect(isLocalTranslationId("")).toBe(false);
  });

  it("maps server translations into snapshots with defaults", () => {
    const snaps = snapshotTranslations([
      serverTranslation(),
      serverTranslation({
        id: "tr-2",
        targetLanguage: "",
        translatedMeaning: null as unknown as string,
        notes: undefined as unknown as string,
        priority: Number.NaN,
        isPrimary: false,
      }),
    ]);

    expect(snaps[0]).toEqual(snapshot[0]);
    expect(snaps[1]).toEqual({
      id: "tr-2",
      targetLanguage: "english",
      equivalentName: "",
      translatedMeaning: "",
      notes: "",
      priority: 0,
      isPrimary: false,
    });
    expect(snapshotTranslations(undefined)).toEqual([]);
  });

  it("snapshots inputs and upserts entries", () => {
    const input: CreateTranslationInput = {
      targetLanguage: "english",
      equivalentName: "",
      translatedMeaning: "Gift",
      priority: 1,
      isPrimary: true,
      notes: "new",
    };
    const entry = snapshotFromInput("tr-3", input);
    expect(entry.translatedMeaning).toBe("Gift");

    const added = upsertTranslationSnapshot(snapshot, entry);
    expect(added.map((item) => item.id)).toEqual(["tr-1", "tr-2", "tr-3"]);

    const updated = upsertTranslationSnapshot(added, {
      ...entry,
      notes: "changed",
    });
    expect(updated.find((item) => item.id === "tr-3")?.notes).toBe("changed");
    expect(updated).toHaveLength(3);
  });

  it("snapshots a full NameTranslation record", () => {
    expect(snapshotFromNameTranslation(serverTranslation())).toEqual(
      snapshot[0],
    );
  });
});

describe("planTranslationChanges", () => {
  it("emits no operations when nothing changed", () => {
    const entries: TranslationFormEntry[] = [
      { id: "tr-1", translation: "Grace", notes: "common" },
      { id: "tr-2", translation: "Favour", notes: "" },
    ];
    expect(planTranslationChanges(entries, snapshot)).toEqual({
      operations: [],
      removedServerIds: [],
    });
  });

  it("creates local entries with index-based priority and isPrimary", () => {
    const localId = createLocalTranslationId();
    const entries: TranslationFormEntry[] = [
      { id: "tr-1", translation: "Grace", notes: "common" },
      { id: "tr-2", translation: "Favour", notes: "" },
      { id: localId, translation: "Gift", notes: "new" },
    ];
    const plan = planTranslationChanges(entries, snapshot);

    expect(plan.operations).toEqual([
      {
        type: "create",
        localId,
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: "Gift",
          priority: 3,
          isPrimary: false,
          notes: "new",
        },
      },
    ]);
    expect(plan.removedServerIds).toEqual([]);
  });

  it("marks the first local entry primary and reorders priorities of existing entries", () => {
    const localId = createLocalTranslationId();
    const entries: TranslationFormEntry[] = [
      { id: localId, translation: "First", notes: "" },
      { id: "tr-1", translation: "Grace", notes: "common" },
      { id: "tr-2", translation: "Favour", notes: "edited" },
    ];
    const plan = planTranslationChanges(entries, snapshot);

    expect(plan.operations).toEqual([
      {
        type: "create",
        localId,
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: "First",
          priority: 1,
          isPrimary: true,
          notes: "",
        },
      },
      {
        type: "update",
        id: "tr-1",
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: "Grace",
          priority: 2,
          isPrimary: false,
          notes: "common",
        },
      },
      {
        type: "update",
        id: "tr-2",
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: "Favour",
          priority: 3,
          isPrimary: false,
          notes: "edited",
        },
      },
    ]);
  });

  it("reports removed server ids without generating delete operations", () => {
    const entries: TranslationFormEntry[] = [
      { id: "tr-2", translation: "Favour", notes: "" },
    ];
    const plan = planTranslationChanges(entries, snapshot);

    expect(plan.removedServerIds).toEqual(["tr-1"]);
    expect(plan.operations).toEqual([
      {
        type: "update",
        id: "tr-2",
        input: {
          targetLanguage: "english",
          equivalentName: "",
          translatedMeaning: "Favour",
          priority: 1,
          isPrimary: true,
          notes: "",
        },
      },
    ]);
  });

  it("updates an unknown server id as changed", () => {
    const entries: TranslationFormEntry[] = [
      { id: "tr-9", translation: "Unknown", notes: "" },
    ];
    const plan = planTranslationChanges(entries, snapshot);
    expect(plan.operations[0]).toMatchObject({
      type: "update",
      id: "tr-9",
      input: {
        targetLanguage: "english",
        priority: 1,
        isPrimary: true,
      },
    });
  });
});

describe("reconciliation", () => {
  it("replaces a local id with the server-created translation", () => {
    const localId = createLocalTranslationId();
    const entries: TranslationFormEntry[] = [
      { id: "tr-1", translation: "Grace", notes: "common" },
      { id: localId, translation: "Gift", notes: "new" },
    ];
    const created = serverTranslation({
      id: "tr-9",
      translatedMeaning: "Gift",
      notes: "new notes",
      priority: 2,
      isPrimary: false,
    });

    const next = reconcileCreatedTranslation(entries, localId, created);

    expect(next).toEqual([
      { id: "tr-1", translation: "Grace", notes: "common" },
      { id: "tr-9", translation: "Gift", notes: "new notes" },
    ]);
  });

  it("uses the server match when present and falls back to submitted input", () => {
    const entries: TranslationFormEntry[] = [
      { id: "tr-1", translation: "Grace", notes: "common" },
    ];
    const input: CreateTranslationInput = {
      targetLanguage: "english",
      equivalentName: "",
      translatedMeaning: "Updated",
      priority: 1,
      isPrimary: true,
      notes: "fallback notes",
    };
    const updated = {
      translations: [
        serverTranslation({
          translatedMeaning: "Server Updated",
          notes: "server notes",
        }),
      ],
    } as unknown as SingleName;

    expect(
      reconcileUpdatedTranslation(entries, "tr-1", updated, input),
    ).toEqual([
      {
        id: "tr-1",
        translation: "Server Updated",
        notes: "server notes",
      },
    ]);

    const withoutMatch = { translations: [] } as unknown as SingleName;
    expect(
      reconcileUpdatedTranslation(entries, "tr-1", withoutMatch, input),
    ).toEqual([
      {
        id: "tr-1",
        translation: "Updated",
        notes: "fallback notes",
      },
    ]);
  });
});

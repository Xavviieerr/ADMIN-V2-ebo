import { describe, expect, it } from "vitest";
import { emptyExpressionFormValues } from "../model/form";
import {
  EXPRESSION_CREATE_DRAFT_KEY,
  clearExpressionDraft,
  loadExpressionDraft,
  normalizeExpressionDraft,
  saveExpressionDraft,
  type DraftStorage,
} from "./draft";

function memoryStorage(initial: Record<string, string> = {}): DraftStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe("expression draft storage", () => {
  it("saves, loads, and clears a draft", () => {
    const storage = memoryStorage();
    const values = {
      ...emptyExpressionFormValues(),
      text: "Draft text",
      themeIds: ["theme-1"],
      translations: [
        {
          language: "urhobo",
          meaning: "Meaning",
          literalTranslation: "Literal",
          answer: "",
        },
      ],
    };

    saveExpressionDraft(values, storage);
    expect(loadExpressionDraft(storage)).toEqual(values);

    clearExpressionDraft(storage);
    expect(loadExpressionDraft(storage)).toBeNull();
  });

  it("returns null for missing or malformed storage values", () => {
    expect(loadExpressionDraft(memoryStorage())).toBeNull();
    expect(
      loadExpressionDraft(
        memoryStorage({ [EXPRESSION_CREATE_DRAFT_KEY]: "not-json" }),
      ),
    ).toBeNull();
    expect(
      loadExpressionDraft(
        memoryStorage({ [EXPRESSION_CREATE_DRAFT_KEY]: JSON.stringify([]) }),
      ),
    ).toBeNull();
  });
});

describe("normalizeExpressionDraft", () => {
  it("sanitizes invalid shapes and nested rows", () => {
    const normalized = normalizeExpressionDraft({
      text: 123,
      kind: "unknown",
      variants: ["ok", 5, null],
      themeIds: ["theme-1", 2],
      translations: [
        { language: "unknown", meaning: "m" },
        "bad-row",
      ],
      words: [{ position: 0, word: "w" }],
      examples: [{ type: "other", content: "c" }],
    });

    expect(normalized).not.toBeNull();
    expect(normalized?.text).toBe("");
    expect(normalized?.kind).toBe("proverb");
    expect(normalized?.variants).toEqual(["ok"]);
    expect(normalized?.themeIds).toEqual(["theme-1"]);
    expect(normalized?.translations).toEqual([
      {
        language: "english",
        meaning: "m",
        literalTranslation: "",
        answer: "",
      },
    ]);
    expect(normalized?.words[0]).toEqual({
      word: "w",
      pronunciation: "",
      linkedWordId: "",
    });
    expect(normalized?.examples[0]).toEqual({
      type: "situation",
      content: "c",
    });
  });
});

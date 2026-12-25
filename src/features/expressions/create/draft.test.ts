import { describe, expect, it } from "vitest";
import { emptyExpressionFormValues } from "../model/form";
import {
  isExpressionDraftEmpty,
  normalizeExpressionDraft,
} from "./draft";

describe("isExpressionDraftEmpty", () => {
  it("treats a fresh form as empty", () => {
    expect(isExpressionDraftEmpty(emptyExpressionFormValues())).toBe(true);
  });

  it("treats any entered value as a real draft", () => {
    expect(
      isExpressionDraftEmpty({
        ...emptyExpressionFormValues(),
        text: "A stitch in time saves nine",
      }),
    ).toBe(false);
    expect(
      isExpressionDraftEmpty({
        ...emptyExpressionFormValues(),
        themeIds: ["theme-1"],
      }),
    ).toBe(false);
  });
});

describe("normalizeExpressionDraft", () => {
  it("returns null for non-object values", () => {
    expect(normalizeExpressionDraft(null)).toBeNull();
    expect(normalizeExpressionDraft([])).toBeNull();
    expect(normalizeExpressionDraft("draft")).toBeNull();
  });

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
      translation: "",
      manualEntry: true,
    });
    expect(normalized?.examples[0]).toEqual({
      type: "situation",
      content: "c",
    });
  });
});

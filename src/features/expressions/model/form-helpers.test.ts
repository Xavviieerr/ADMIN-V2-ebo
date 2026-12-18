import { describe, expect, it } from "vitest";
import {
  expressionErrorFieldId,
  normalizeExpressionRegionNames,
} from "./form";

describe("normalizeExpressionRegionNames", () => {
  it("trims, drops blanks, and de-duplicates case-insensitively", () => {
    expect(
      normalizeExpressionRegionNames([
        { id: "1", name: " Delta " },
        { id: "2", name: "delta" },
        { id: "3", name: "   " },
        { id: "4", name: "Uhrobo " },
      ]),
    ).toEqual(["Delta", "Uhrobo"]);
  });

  it("returns an empty list for no options", () => {
    expect(normalizeExpressionRegionNames([])).toEqual([]);
  });
});

describe("expressionErrorFieldId", () => {
  it("maps core and nested validation keys to field ids", () => {
    expect(expressionErrorFieldId("text")).toBe("expression-text");
    expect(expressionErrorFieldId("originFolktaleId")).toBe(
      "expression-origin-folktale",
    );
    expect(expressionErrorFieldId("translations.2.language")).toBe(
      "expression-translation-language-2",
    );
    expect(expressionErrorFieldId("translations.0.literalTranslation")).toBe(
      "expression-translation-literal-0",
    );
    expect(expressionErrorFieldId("words.1.linkedWordId")).toBe(
      "expression-word-linked-1",
    );
    expect(expressionErrorFieldId("examples.3.content")).toBe(
      "expression-example-content-3",
    );
  });

  it("falls back to the form-level error summary", () => {
    expect(expressionErrorFieldId("unknown")).toBe("expression-form-errors");
  });
});

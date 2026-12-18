import { describe, expect, it } from "vitest";
import { emptyExpressionFormValues } from "../model/form";
import type { ExpressionFormValues } from "../model/types";
import {
  expressionStageHref,
  nextExpressionStageHref,
  previousExpressionStageHref,
  toExpressionStage,
} from "./stage-nav";
import {
  collectExpressionIssues,
  errorsForStage,
  issuesByStage,
  overviewContinueStage,
  stageState,
} from "./stage-status";

function validValues(
  overrides: Partial<ExpressionFormValues> = {},
): ExpressionFormValues {
  return {
    ...emptyExpressionFormValues(),
    text: "Actions speak louder than words",
    kind: "proverb",
    meaning: "Deeds matter more than speech",
    region: "Delta",
    ...overrides,
  };
}

describe("expression stage navigation", () => {
  it("normalizes unknown stages to overview and builds stage hrefs", () => {
    expect(toExpressionStage("details")).toBe("details");
    expect(toExpressionStage("nope")).toBe("overview");
    expect(toExpressionStage(null)).toBe("overview");
    expect(expressionStageHref("overview")).toBe("/guonopedia/expressions/add");
    expect(expressionStageHref("words")).toBe(
      "/guonopedia/expressions/add?stage=words",
    );
  });

  it("navigates previous and next stages", () => {
    expect(previousExpressionStageHref("overview")).toBe(
      "/guonopedia/expressions",
    );
    expect(previousExpressionStageHref("details")).toBe(
      "/guonopedia/expressions/add",
    );
    expect(nextExpressionStageHref("examples")).toBe(
      "/guonopedia/expressions/add?stage=preview",
    );
    expect(nextExpressionStageHref("preview")).toBe(
      "/guonopedia/expressions",
    );
  });
});

describe("expression stage status", () => {
  it("scopes validation errors to their owning stage", () => {
    const errors = {
      text: "Expression text is required.",
      "translations.0.language": "Select a language.",
      "words.0.word": "Word is required.",
      "examples.0.content": "Example content must be at least 5 characters.",
    };
    expect(Object.keys(errorsForStage(errors, "details"))).toEqual(["text"]);
    expect(Object.keys(errorsForStage(errors, "translations"))).toEqual([
      "translations.0.language",
    ]);
    expect(Object.keys(errorsForStage(errors, "words"))).toEqual([
      "words.0.word",
    ]);
    expect(Object.keys(errorsForStage(errors, "examples"))).toEqual([
      "examples.0.content",
    ]);
    expect(errorsForStage(errors, "preview")).toEqual({});
  });

  it("reports per-stage state for empty and complete forms", () => {
    const empty = emptyExpressionFormValues();
    expect(stageState("details", empty)).toBe("notStarted");
    expect(stageState("themes", empty)).toBe("notStarted");
    expect(stageState("translations", empty)).toBe("notStarted");

    const valid = validValues({ themeIds: ["theme-1"] });
    expect(stageState("details", valid)).toBe("complete");
    expect(stageState("themes", valid)).toBe("complete");
    expect(stageState("translations", valid)).toBe("notStarted");
    expect(stageState("preview", valid)).toBe("complete");
  });

  it("marks partial details and nested stages as in progress", () => {
    const partial = emptyExpressionFormValues();
    partial.text = "Half typed";
    expect(stageState("details", partial)).toBe("inProgress");

    const values = validValues({
      translations: [
        { language: "english", meaning: "", literalTranslation: "", answer: "" },
      ],
      words: [],
      examples: [],
    });
    expect(stageState("translations", values)).toBe("inProgress");
    expect(stageState("preview", values)).toBe("inProgress");
  });

  it("collects issues and chooses the continue stage", () => {
    const empty = emptyExpressionFormValues();
    const issues = collectExpressionIssues(empty);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.every((issue) => issue.stage === "details")).toBe(true);
    expect(issuesByStage(issues).details).toBe(issues.length);
    expect(overviewContinueStage(empty)).toBe("details");

    const valid = validValues({ themeIds: ["theme-1"] });
    expect(collectExpressionIssues(valid)).toEqual([]);
    expect(overviewContinueStage(valid)).toBe("preview");

    const invalidTranslation = validValues({
      translations: [
        { language: "english", meaning: "m", literalTranslation: "l", answer: "" },
      ],
    });
    expect(overviewContinueStage(invalidTranslation)).toBe("translations");
  });
});

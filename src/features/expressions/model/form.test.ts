import { describe, expect, it } from "vitest";
import {
  buildCreateExpressionPayload,
  buildUpdateExpressionPayload,
  emptyExpressionFormValues,
  expressionFormValuesFromDetail,
  haveSameThemeIds,
  validateExpressionForm,
} from "./form";
import type { ExpressionDetail, ExpressionFormValues } from "./types";

function completeForm(
  overrides: Partial<ExpressionFormValues> = {},
): ExpressionFormValues {
  return {
    ...emptyExpressionFormValues(),
    text: "  Actions speak louder than words  ",
    kind: "proverb",
    meaning: "  Deeds matter more than speech  ",
    region: "  Delta  ",
    ...overrides,
  };
}

describe("validateExpressionForm", () => {
  it("requires core fields and a riddle answer", () => {
    const errors = validateExpressionForm(
      completeForm({ text: " ", meaning: " ", region: " ", kind: "riddle" }),
    );
    expect(errors.text).toBeTruthy();
    expect(errors.meaning).toBeTruthy();
    expect(errors.region).toBeTruthy();
    expect(errors.answer).toBeTruthy();
  });

  it("validates nested create rows but skips them on edit", () => {
    const values = completeForm({
      translations: [
        { language: "", meaning: "x", literalTranslation: "y", answer: "" },
      ],
      words: [
        {
          word: "",
          pronunciation: "",
          linkedWordId: "not-a-uuid",
          translation: "",
          manualEntry: false,
        },
      ],
      examples: [
        { type: "situation", content: "abc" },
      ],
    });

    const createErrors = validateExpressionForm(values, "create");
    expect(createErrors["translations.0.language"]).toBeTruthy();
    expect(createErrors["translations.0.meaning"]).toBeTruthy();
    expect(createErrors["translations.0.literalTranslation"]).toBeTruthy();
    expect(createErrors["words.0.word"]).toBeTruthy();
    expect(createErrors["words.0.linkedWordId"]).toBeTruthy();
    expect(createErrors["examples.0.content"]).toBeTruthy();
    expect("words.0.position" in createErrors).toBe(false);
    expect("examples.0.order" in createErrors).toBe(false);

    expect(validateExpressionForm(values, "edit")).toEqual({});
  });
});

describe("buildCreateExpressionPayload", () => {
  it("builds the backend-confirmed create payload without audio keys", () => {
    const payload = buildCreateExpressionPayload(
      completeForm({
        variants: ["  Variant one  ", "   "],
        originFolktaleId: "  ",
        originNote: "  from a tale ",
        themeIds: ["theme-1"],
        translations: [
          {
            language: "english",
            meaning: "  mm  ",
            literalTranslation: " lt ",
            answer: "ignored for non-riddle",
          },
        ],
        words: [
          {
            word: " word ",
            pronunciation: " ",
            linkedWordId: " ",
            translation: "",
            manualEntry: false,
          },
          {
            word: " second ",
            pronunciation: "p",
            linkedWordId: "",
            translation: "",
            manualEntry: false,
          },
        ],
        examples: [
          { type: "situation", content: "  Example content  " },
          { type: "dialogue", content: "Second example" },
        ],
      }),
    );

    expect(payload).toEqual({
      text: "Actions speak louder than words",
      kind: "proverb",
      meaning: "Deeds matter more than speech",
      answer: null,
      variants: ["Variant one"],
      region: "Delta",
      originFolktaleId: null,
      originNote: "from a tale",
      themeIds: ["theme-1"],
      translations: [
        {
          language: "english",
          meaning: "mm",
          literalTranslation: "lt",
          answer: "",
        },
      ],
      words: [
        {
          position: 1,
          word: "word",
          pronunciation: null,
          linkedWordId: null,
          translations: [],
        },
        {
          position: 2,
          word: "second",
          pronunciation: "p",
          linkedWordId: null,
          translations: [],
        },
      ],
      examples: [
        {
          type: "situation",
          content: "Example content",
          order: 1,
          translations: [],
        },
        {
          type: "dialogue",
          content: "Second example",
          order: 2,
          translations: [],
        },
      ],
    });
    expect("audioUrl" in payload).toBe(false);
    expect("audioDurationSeconds" in payload).toBe(false);
    expect("speakerName" in payload).toBe(false);
  });

  it("sends the riddle answer when the kind is riddle", () => {
    const payload = buildCreateExpressionPayload(
      completeForm({ kind: "riddle", answer: "  An echo  " }),
    );
    expect(payload.answer).toBe("An echo");
  });
});

describe("buildUpdateExpressionPayload", () => {
  it("only includes fields accepted by PATCH /admin/expressions/:id", () => {
    const payload = buildUpdateExpressionPayload(
      completeForm({
        kind: "riddle",
        answer: "  An echo ",
        variants: ["one"],
        originFolktaleId: "",
        originNote: "",
      }),
    );

    expect(payload).toEqual({
      text: "Actions speak louder than words",
      kind: "riddle",
      meaning: "Deeds matter more than speech",
      answer: "An echo",
      variants: ["one"],
      region: "Delta",
      originFolktaleId: null,
      originNote: null,
    });
    expect("themeIds" in payload).toBe(false);
    expect("translations" in payload).toBe(false);
    expect("words" in payload).toBe(false);
    expect("examples" in payload).toBe(false);
    expect("audioUrl" in payload).toBe(false);
  });
});

describe("expressionFormValuesFromDetail", () => {
  it("prefills core and nested fields from the detail response", () => {
    const detail: ExpressionDetail = {
      id: "expr-1",
      text: "Text",
      kind: "idiom",
      meaning: "Meaning",
      answer: null,
      region: "Ughelli",
      status: "draft",
      variants: ["v1"],
      originFolktaleId: "2651d578-7b67-46b2-a508-affbe34da0d6",
      originNote: "note",
      themes: [
        { id: "theme-1", slug: "one", name: "One" },
        { id: "theme-2", slug: "two", name: "Two" },
      ],
      translations: [
        {
          language: "english",
          meaning: "Meaning",
          literalTranslation: "Literal",
          answer: "",
        },
      ],
      words: [
        {
          id: "word-1",
          position: 1,
          word: "Text",
          pronunciation: "tekst",
          linkedWordId: null,
        },
      ],
      examples: [
        { id: "ex-1", type: "dialogue", content: "Example", order: 1 },
      ],
    };

    const values = expressionFormValuesFromDetail(detail);
    expect(values).toMatchObject({
      text: "Text",
      kind: "idiom",
      meaning: "Meaning",
      region: "Ughelli",
      variants: ["v1"],
      themeIds: ["theme-1", "theme-2"],
      originNote: "note",
    });
    expect(values.translations[0]).toEqual({
      language: "english",
      meaning: "Meaning",
      literalTranslation: "Literal",
      answer: "",
    });
    expect(values.words[0]).toEqual({
      word: "Text",
      pronunciation: "tekst",
      linkedWordId: "",
      translation: "",
      manualEntry: true,
    });
    expect(values.examples[0]).toEqual({
      type: "dialogue",
      content: "Example",
    });
    expect("audioUrl" in values).toBe(false);
  });
});

describe("haveSameThemeIds", () => {
  it("compares theme ID sets ignoring order", () => {
    expect(haveSameThemeIds(["a", "b"], ["b", "a"])).toBe(true);
    expect(haveSameThemeIds(["a"], ["a", "b"])).toBe(false);
    expect(haveSameThemeIds(["a", "a"], ["a", "b"])).toBe(false);
  });
});

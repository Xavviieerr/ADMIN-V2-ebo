import { describe, expect, it } from "vitest";
import {
  MAX_THEME_ICON_BYTES,
  nextThemeOrder,
  slugifyThemeName,
  themeDisplayName,
  validateThemeForm,
  validateThemeIconFile,
  validateTranslationForm,
} from "./validation";

describe("validateThemeIconFile", () => {
  it("accepts images up to 500KB", () => {
    expect(MAX_THEME_ICON_BYTES).toBe(500 * 1024);
    expect(
      validateThemeIconFile({ type: "image/png", size: MAX_THEME_ICON_BYTES }),
    ).toBeNull();
  });

  it("rejects images larger than 500KB", () => {
    expect(
      validateThemeIconFile({
        type: "image/png",
        size: MAX_THEME_ICON_BYTES + 1,
      }),
    ).toBe("iconSize");
  });

  it("rejects non-image files", () => {
    expect(validateThemeIconFile({ type: "application/pdf", size: 10 })).toBe(
      "iconType",
    );
  });
});

describe("slugifyThemeName", () => {
  it("normalizes names into URL-safe slugs", () => {
    expect(slugifyThemeName("  Family & Relationships  ")).toBe(
      "family-relationships",
    );
    expect(slugifyThemeName("Café -- Life")).toBe("cafe-life");
    expect(slugifyThemeName("___")).toBe("");
  });
});

describe("validateThemeForm", () => {
  it("requires a non-blank name", () => {
    expect(
      validateThemeForm({
        name: "   ",
        description: "",
        icon: "",
        isActive: true,
      }),
    ).toEqual({ name: "nameRequired" });
  });

  it("accepts a complete theme form", () => {
    expect(
      validateThemeForm({
        name: "Family",
        description: "",
        icon: "",
        isActive: true,
      }),
    ).toEqual({});
  });
});

describe("nextThemeOrder", () => {
  it("appends after the highest existing order", () => {
    expect(nextThemeOrder([])).toBe(1);
    expect(nextThemeOrder([{ order: 1 }, { order: 4 }, { order: null }])).toBe(5);
    expect(nextThemeOrder([{ order: null }])).toBe(1);
  });
});

describe("validateTranslationForm", () => {
  it("requires language and name", () => {
    expect(
      validateTranslationForm({
        language: "",
        name: "",
        description: "ignored",
      }),
    ).toEqual({ language: "languageRequired", name: "nameRequired" });
  });

  it("accepts a complete translation", () => {
    expect(
      validateTranslationForm({
        language: "urhobo",
        name: "Ivie",
        description: "Family",
      }),
    ).toEqual({});
  });
});

describe("themeDisplayName", () => {
  it("prefers the theme name, then the English translation", () => {
    expect(
      themeDisplayName({
        name: "Family",
        slug: "family",
        translations: [{ language: "english", name: "Family EN" }],
      }),
    ).toBe("Family");

    expect(
      themeDisplayName({
        name: "  ",
        slug: "family",
        translations: [
          { language: "urhobo", name: "Ivie" },
          { language: "english", name: "Family EN" },
        ],
      }),
    ).toBe("Family EN");
  });

  it("falls back to the first named translation, then the slug", () => {
    expect(
      themeDisplayName({
        slug: "family",
        translations: [{ language: "urhobo", name: "Ivie" }],
      }),
    ).toBe("Ivie");

    expect(themeDisplayName({ slug: "family", translations: [] })).toBe(
      "family",
    );

    expect(themeDisplayName({ slug: "", translations: [] })).toBeTruthy();
  });
});

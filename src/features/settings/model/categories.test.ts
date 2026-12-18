import { describe, expect, it } from "vitest";
import {
  normalizeSettingsCategory,
  settingsCategoryHref,
} from "./categories";

describe("normalizeSettingsCategory", () => {
  it("returns the requested valid category", () => {
    expect(normalizeSettingsCategory("donations")).toBe("donations");
    expect(normalizeSettingsCategory("resources")).toBe("resources");
    expect(normalizeSettingsCategory("session")).toBe("session");
  });

  it("falls back to account for missing or unknown categories", () => {
    expect(normalizeSettingsCategory(undefined)).toBe("account");
    expect(normalizeSettingsCategory("")).toBe("account");
    expect(normalizeSettingsCategory("permissions")).toBe("account");
  });
});

describe("settingsCategoryHref", () => {
  it("builds URL-driven category links", () => {
    expect(settingsCategoryHref("donations")).toBe(
      "/settings?category=donations",
    );
  });
});

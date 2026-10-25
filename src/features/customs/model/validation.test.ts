import { describe, expect, it } from "vitest";
import {
  isValidVideoUrl,
  validateCustomCore,
  validateEntry,
  validateReason,
  validateSectionTitle,
  validateVideoUrls,
} from "./validation";

describe("validateCustomCore", () => {
  it("requires the title, category and short description", () => {
    expect(validateCustomCore({})).toEqual({
      title: "customs.validation.titleRequired",
      category: "customs.validation.categoryRequired",
      shortDescription: "customs.validation.shortDescriptionRequired",
    });
  });

  it("enforces the verified minimum lengths", () => {
    expect(
      validateCustomCore({
        title: "A",
        category: "food_and_cuisine",
        shortDescription: "Too short",
      }),
    ).toEqual({
      title: "customs.validation.titleMin",
      shortDescription: "customs.validation.shortDescriptionMin",
    });
  });

  it("rejects an unknown category literal", () => {
    expect(
      validateCustomCore({
        title: "New Yam Festival",
        category: "not_a_category",
        shortDescription: "A harvest celebration with dances.",
      }),
    ).toEqual({ category: "customs.validation.categoryRequired" });
  });

  it("accepts the minimum valid values", () => {
    expect(
      validateCustomCore({
        title: "Yam",
        category: "food_and_cuisine",
        shortDescription: "Ten chars!",
      }),
    ).toEqual({});
  });
});

describe("validateSectionTitle", () => {
  it("requires a title and enforces two characters", () => {
    expect(validateSectionTitle("   ")).toBe("customs.validation.sectionTitleRequired");
    expect(validateSectionTitle("A")).toBe("customs.validation.sectionTitleMin");
    expect(validateSectionTitle("Origins")).toBeNull();
  });
});

describe("validateEntry", () => {
  it("checks title before content", () => {
    expect(validateEntry("", "")).toBe("customs.validation.entryTitleRequired");
    expect(validateEntry("A", "long enough content")).toBe(
      "customs.validation.entryTitleMin",
    );
  });

  it("requires at least ten characters of content", () => {
    expect(validateEntry("First harvest", "short")).toBe(
      "customs.validation.entryContentMin",
    );
    expect(validateEntry("First harvest", "Ten chars!")).toBeNull();
  });
});

describe("video URL validation", () => {
  it("accepts http(s) links and blank values", () => {
    expect(isValidVideoUrl("")).toBe(true);
    expect(isValidVideoUrl("https://youtu.be/example")).toBe(true);
    expect(isValidVideoUrl("http://example.com/video")).toBe(true);
  });

  it("rejects other protocols and malformed values", () => {
    expect(isValidVideoUrl("ftp://example.com/video")).toBe(false);
    expect(isValidVideoUrl("not a url")).toBe(false);
    expect(validateVideoUrls(["https://youtu.be/example", "oops"])).toBe(
      "customs.validation.videoUrlInvalid",
    );
    expect(validateVideoUrls(["https://youtu.be/example"])).toBeNull();
  });
});

describe("validateReason", () => {
  it("requires a non-blank rejection reason", () => {
    expect(validateReason("   ")).toBe("customs.validation.reasonRequired");
    expect(validateReason("Duplicate entry")).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import {
  expressionListLimit,
  expressionsListHref,
  isUuid,
  parseExpressionsListQuery,
} from "./list-query";

const VALID_ID = "2651d578-7b67-46b2-a508-affbe34da0d6";

describe("parseExpressionsListQuery", () => {
  it("applies defaults and trims text filters", () => {
    expect(
      parseExpressionsListQuery({
        search: "  proverb  ",
        theme: "  family ",
        region: "  delta ",
      }),
    ).toEqual({
      page: 1,
      search: "proverb",
      kind: "",
      status: "",
      language: "",
      theme: "family",
      region: "delta",
    });
  });

  it("keeps supported filter values and page", () => {
    expect(
      parseExpressionsListQuery({
        page: "3",
        search: "water",
        kind: "idiom",
        status: "pending",
        language: "urhobo",
        theme: "nature",
        region: "warri",
      }),
    ).toEqual({
      page: 3,
      search: "water",
      kind: "idiom",
      status: "pending",
      language: "urhobo",
      theme: "nature",
      region: "warri",
    });
  });

  it.each([
    ["kind", "song"],
    ["status", "in-review"],
    ["language", "klingon"],
    ["page", "0"],
    ["page", "abc"],
  ])("falls back safely for an invalid %s", (key, value) => {
    const query = parseExpressionsListQuery({ [key]: value });
    expect(query[key as keyof typeof query]).toBe(key === "page" ? 1 : "");
  });
});

describe("expressionsListHref", () => {
  it("encodes active filters and always includes page", () => {
    const href = expressionsListHref({
      search: "big rain",
      kind: "proverb",
      status: "approved",
      language: "urhobo",
      theme: "nature & land",
      region: "delta",
      page: 2,
    });

    expect(href).toBe(
      "/guonopedia/expressions?search=big+rain&kind=proverb&status=approved&language=urhobo&theme=nature+%26+land&region=delta&page=2",
    );
  });

  it("omits empty filters and defaults an invalid page to 1", () => {
    const href = expressionsListHref({
      search: "",
      kind: "",
      status: "",
      language: "",
      theme: "",
      region: "",
      page: 0,
    });

    expect(href).toBe("/guonopedia/expressions?page=1");
  });
});

describe("isUuid", () => {
  it("accepts a canonical UUID in either case", () => {
    expect(isUuid(VALID_ID)).toBe(true);
    expect(isUuid(VALID_ID.toUpperCase())).toBe(true);
  });

  it("rejects malformed values", () => {
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid(null)).toBe(false);
    expect(isUuid(`${VALID_ID}x`)).toBe(false);
  });
});

describe("expressionListLimit", () => {
  it("returns the configured page size", () => {
    expect(expressionListLimit()).toBe(10);
  });
});

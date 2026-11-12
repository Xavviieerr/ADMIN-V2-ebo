import { describe, expect, it } from "vitest";
import {
  folktalesListHref,
  isFolktaleStatus,
  isUuid,
  parseFolktalesListQuery,
  readFolktalesToolbarFilters,
} from "./list-query";

const VALID_ID = "d5c0d192-c858-448a-b139-ead5459e7538";

describe("parseFolktalesListQuery", () => {
  it("applies defaults and trims the search term", () => {
    expect(parseFolktalesListQuery({ search: "  the rabbit  " })).toEqual({
      search: "the rabbit",
      type: "",
      status: "",
      page: 1,
    });
  });

  it("keeps types and statuses the backend accepts", () => {
    expect(
      parseFolktalesListQuery({
        type: "animal_fable",
        status: "approved",
        page: "3",
      }),
    ).toEqual({
      search: "",
      type: "animal_fable",
      status: "approved",
      page: 3,
    });
  });

  it("drops unknown filter values instead of forwarding them", () => {
    const query = parseFolktalesListQuery({
      type: "space_opera",
      status: "in-review",
    });

    expect(query.type).toBe("");
    expect(query.status).toBe("");
  });

  it("never forwards the legacy `submitted` status filter", () => {
    // The list endpoint rejects it; legacy rows are read as pending instead.
    expect(parseFolktalesListQuery({ status: "submitted" }).status).toBe("");
  });

  it("falls back to page 1 for invalid or negative pages", () => {
    expect(parseFolktalesListQuery({ page: "0" }).page).toBe(1);
    expect(parseFolktalesListQuery({ page: "-2" }).page).toBe(1);
    expect(parseFolktalesListQuery({ page: "abc" }).page).toBe(1);
  });
});

describe("readFolktalesToolbarFilters", () => {
  it("reads and sanitises URLSearchParams", () => {
    const params = new URLSearchParams({
      search: "tortoise",
      type: "trickster",
      status: "pending",
    });

    expect(readFolktalesToolbarFilters(params)).toEqual({
      search: "tortoise",
      type: "trickster",
      status: "pending",
    });
  });

  it("returns empty values for missing or invalid params", () => {
    const params = new URLSearchParams({
      type: "not-a-type",
      status: "not-a-status",
    });

    expect(readFolktalesToolbarFilters(params)).toEqual({
      search: "",
      type: "",
      status: "",
    });
  });
});

describe("folktalesListHref", () => {
  it("writes only non-default values", () => {
    expect(folktalesListHref({ page: 1 })).toBe("/guonopedia/folktales?page=1");
    expect(
      folktalesListHref({
        search: "rabbit",
        type: "animal_fable",
        status: "approved",
        page: 2,
      }),
    ).toBe(
      "/guonopedia/folktales?search=rabbit&type=animal_fable&status=approved&page=2",
    );
  });
});

describe("isUuid", () => {
  it("accepts UUIDs used by detail and edit routes", () => {
    expect(isUuid(VALID_ID)).toBe(true);
    expect(isUuid(VALID_ID.toUpperCase())).toBe(true);
  });

  it("rejects anything that cannot be an id", () => {
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("")).toBe(false);
    expect(isUuid(null)).toBe(false);
    expect(isUuid(undefined)).toBe(false);
  });
});

describe("isFolktaleStatus", () => {
  it("recognises stored statuses, including the legacy value", () => {
    expect(isFolktaleStatus("draft")).toBe(true);
    expect(isFolktaleStatus("submitted")).toBe(true);
    expect(isFolktaleStatus("archived")).toBe(true);
    expect(isFolktaleStatus("published")).toBe(false);
  });
});

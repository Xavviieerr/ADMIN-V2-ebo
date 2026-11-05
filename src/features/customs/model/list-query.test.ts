import { describe, expect, it } from "vitest";
import { customsListHref, parseCustomsListQuery, readCustomsToolbarFilters } from "./list-query";

const VALID_ID = "d5c0d192-c858-448a-b139-ead5459e7538";

describe("parseCustomsListQuery", () => {
  it("applies defaults and trims the search term", () => {
    expect(parseCustomsListQuery({ search: "  masquerade  " })).toEqual({
      search: "masquerade",
      category: "",
      subCategory: "",
      status: "",
      createdBy: "",
      sortBy: "",
      sortDir: "",
      page: 1,
    });
  });

  it("keeps values the backend accepts", () => {
    const query = parseCustomsListQuery({
      category: "festivals_and_celebrations",
      subCategory: "New Yam Festival",
      status: "approved",
      sortBy: "title",
      sortDir: "ASC",
      createdBy: VALID_ID,
      page: "3",
    });

    expect(query).toMatchObject({
      category: "festivals_and_celebrations",
      subCategory: "New Yam Festival",
      status: "approved",
      sortBy: "title",
      sortDir: "ASC",
      createdBy: VALID_ID,
      page: 3,
    });
  });

  it.each([
    ["category", "not_a_category"],
    ["subCategory", "Not A Subcategory"],
    ["status", "draft"],
    ["status", "in-review"],
    ["sortBy", "not_a_field"],
    ["sortDir", "sideways"],
    ["createdBy", "not-a-uuid"],
    ["page", "0"],
  ])("falls back safely for an invalid %s", (key, value) => {
    const query = parseCustomsListQuery({ [key]: value });
    const fallback = {
      category: "",
      subCategory: "",
      status: "",
      sortBy: "",
      sortDir: "",
      createdBy: "",
      page: 1,
    }[key];

    expect(query[key as keyof typeof query]).toBe(fallback);
  });
});

describe("readCustomsToolbarFilters", () => {
  it("sanitises unsupported URL values instead of echoing them into controls", () => {
    const params = new URLSearchParams({
      category: "bad",
      status: "draft",
      sortBy: "not_a_field",
      sortDir: "up",
    });

    expect(readCustomsToolbarFilters(params)).toEqual({
      search: "",
      category: "",
      subCategory: "",
      status: "",
      sortBy: "",
      sortDir: "",
    });
  });

  it("keeps a supported title sort", () => {
    const params = new URLSearchParams({ sortBy: "title", sortDir: "ASC" });

    expect(readCustomsToolbarFilters(params)).toMatchObject({
      sortBy: "title",
      sortDir: "ASC",
    });
  });
});

describe("customsListHref", () => {
  it("omits sort values when no sort is selected", () => {
    const href = customsListHref({
      search: "new yam",
      category: "festivals_and_celebrations",
      page: 2,
    });

    expect(href).toBe(
      "/guonopedia/customs?search=new+yam&category=festivals_and_celebrations&page=2",
    );
    expect(href).not.toContain("sortBy");
    expect(href).not.toContain("sortDir");
  });

  it("keeps a sort so paging preserves the table order", () => {
    const href = customsListHref({ sortBy: "title", sortDir: "ASC", page: 4 });

    expect(href).toContain("sortBy=title");
    expect(href).toContain("sortDir=ASC");
    expect(href).toContain("page=4");
  });
});

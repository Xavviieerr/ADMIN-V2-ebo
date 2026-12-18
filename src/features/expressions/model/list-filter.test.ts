import { describe, expect, it } from "vitest";
import {
  filterExpressionsLocally,
  paginateExpressionItems,
} from "./list-filter";
import type { ExpressionListItem } from "./types";

function item(
  id: string,
  overrides: Partial<ExpressionListItem> = {},
): ExpressionListItem {
  return {
    id,
    text: `Expression ${id}`,
    kind: "proverb",
    status: "approved",
    ...overrides,
  };
}

describe("filterExpressionsLocally", () => {
  const items = [
    item("1", {
      region: " Delta ",
      themes: [{ id: "theme-a", slug: "family" }],
    }),
    item("2", {
      region: "Uhrobo",
      themes: [{ id: "theme-b", slug: "nature" }],
    }),
    item("3", {
      region: null,
      themes: undefined,
    }),
  ];

  it("filters by theme id and region case-insensitively", () => {
    expect(
      filterExpressionsLocally(items, { theme: "theme-a", region: "" }).map(
        (entry) => entry.id,
      ),
    ).toEqual(["1"]);
    expect(
      filterExpressionsLocally(items, { theme: "", region: "delta" }).map(
        (entry) => entry.id,
      ),
    ).toEqual(["1"]);
    expect(
      filterExpressionsLocally(items, {
        theme: "theme-b",
        region: "uhrobo",
      }).map((entry) => entry.id),
    ).toEqual(["2"]);
  });

  it("returns all hydrated items when no local filters are active", () => {
    expect(
      filterExpressionsLocally(items, { theme: "", region: "" }),
    ).toHaveLength(3);
  });
});

describe("paginateExpressionItems", () => {
  it("paginates filtered results with honest counts", () => {
    const items = Array.from({ length: 5 }, (_, index) => item(String(index)));
    const page = paginateExpressionItems(items, 2, 2);
    expect(page).toMatchObject({
      total: 5,
      page: 2,
      limit: 2,
      totalPages: 3,
      hasNext: true,
      hasPrev: true,
    });
    expect(page.items.map((entry) => entry.id)).toEqual(["2", "3"]);
  });

  it("handles an empty result set", () => {
    expect(paginateExpressionItems([], 1, 10)).toEqual({
      items: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    });
  });
});

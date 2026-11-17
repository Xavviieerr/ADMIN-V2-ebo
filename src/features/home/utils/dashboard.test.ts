import { describe, expect, it } from "vitest";
import {
  getHealthRows,
  getPendingWords,
  getPlatformRows,
  getTopContributorCount,
  getTopContributorName,
  pickGrowthPeriod,
  sumGrowth,
} from "./dashboard";
import type { ContentHealth, HomeWord, TopContributor } from "../types";

const word = (id: string, status: string, createdAt: string): HomeWord => ({
  id,
  ota: id,
  status,
  createdAt,
});

const health: ContentHealth = {
  dictionaryHealth: {
    count: 10,
    approved: 5,
    pending: 4,
    rejected: 1,
    lastAdded: "2026-10-21T00:00:00.000Z",
    lastAddedLabel: "Oct 21",
  },
  customHealth: {
    count: 2,
    approved: 1,
    pending: 1,
    rejected: 0,
    lastAdded: null,
    lastAddedLabel: null,
  },
  placeHealth: {
    count: 3,
    approved: 1,
    pending: 2,
    rejected: 0,
    lastAdded: null,
    lastAddedLabel: null,
  },
  nameHealth: {
    count: 4,
    approved: 2,
    pending: 2,
    rejected: 0,
    lastAdded: null,
    lastAddedLabel: null,
  },
  notableFigureHealth: {
    count: 5,
    approved: 3,
    pending: 2,
    rejected: 0,
    lastAdded: null,
    lastAddedLabel: null,
  },
  folktaleHealth: {
    count: 4,
    approved: 2,
    pending: 0,
    rejected: 0,
    lastAdded: "2026-11-13T00:00:00.000Z",
    lastAddedLabel: "Nov 13",
  },
};

describe("home dashboard helpers", () => {
  it("sums growth points and picks the period that has data", () => {
    const weekly = [{ label: "Mon", count: 0 }];
    const monthly = [
      { label: "Jan", count: 2 },
      { label: "Feb", count: 3 },
    ];

    expect(sumGrowth(monthly)).toBe(5);
    expect(pickGrowthPeriod(weekly, monthly)).toBe("monthly");
    expect(pickGrowthPeriod(monthly, weekly)).toBe("weekly");
  });

  it("filters pending words and sorts newest first", () => {
    const words = [
      word("older", "pending", "2026-10-01T00:00:00.000Z"),
      word("approved", "approved", "2026-10-20T00:00:00.000Z"),
      word("newer", "pending", "2026-10-21T00:00:00.000Z"),
    ];

    expect(getPendingWords(words).map((item) => item.id)).toEqual(["newer", "older"]);
  });

  it("maps missing platforms to the unspecified bucket and sorts by total", () => {
    const rows = getPlatformRows([
      { platform: null, total: "62" },
      { platform: "web", total: "29" },
      { platform: "mobile", total: "9" },
    ]);

    expect(rows.map((row) => row.key)).toEqual(["unspecified", "web", "mobile"]);
    expect(rows[0].total).toBe(62);
  });

  it("orders content health rows and keeps section counts", () => {
    const rows = getHealthRows(health);

    expect(rows.map((row) => row.key)).toEqual([
      "dictionaryHealth",
      "customHealth",
      "placeHealth",
      "nameHealth",
      "notableFigureHealth",
      "folktaleHealth",
    ]);
    expect(rows[0].section.pending).toBe(4);
    expect(rows[0].permission).toBe("view_word");
    expect(rows[5].permission).toBe("view_folktale");
    expect(rows[5].href).toBe("/guonopedia/folktales");
  });

  it("returns no health rows without payload", () => {
    expect(getHealthRows(undefined)).toEqual([]);
  });

  it("normalizes alternate section keys and total counts", () => {
    const alternate = {
      dictionary: {
        total: 8,
        approved: 3,
        pending: 4,
        rejected: 1,
        lastAdded: null,
        lastAddedLabel: null,
      },
    } as unknown as ContentHealth;

    const row = getHealthRows(alternate)[0];

    expect(row.section.count).toBe(8);
    expect(row.section.approved).toBe(3);
  });

  it("reads contributor names and counts defensively", () => {
    const contributor: TopContributor = {
      id: "1",
      first_name: "Chioma",
      last_name: "Ohazulike",
      contributions: 12,
    };

    expect(getTopContributorName(contributor)).toBe("Chioma Ohazulike");
    expect(getTopContributorCount(contributor)).toBe(12);
    expect(getTopContributorName({ id: "2", email: "a@b.com" })).toBe("a@b.com");
    expect(getTopContributorCount({ id: "2", active_days: "18" })).toBe(18);
  });
});

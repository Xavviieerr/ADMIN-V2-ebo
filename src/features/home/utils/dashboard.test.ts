import { describe, expect, it } from "vitest";
import {
  getHealthRows,
  getOpenClassApplications,
  getOpenSupportTickets,
  getPendingWords,
  getPlatformRows,
  getTopContributorCount,
  getTopContributorName,
  normalizeClassApplicationStats,
  normalizeSupportTicketStats,
  pickGrowthPeriod,
  sumGrowth,
} from "./dashboard";
import type {
  ClassApplicationStats,
  ContentHealth,
  HomeWord,
  SupportTicketStats,
  TopContributor,
} from "../types";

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
  expressionHealth: {
    count: 6,
    approved: 3,
    pending: 2,
    rejected: 1,
    lastAdded: "2026-10-27T00:00:00.000Z",
    lastAddedLabel: "Oct 27",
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
      "expressionHealth",
      "customHealth",
      "placeHealth",
      "nameHealth",
      "notableFigureHealth",
      "folktaleHealth",
    ]);
    expect(rows[0].section.pending).toBe(4);
    expect(rows[0].permission).toBe("view_word");
    expect(rows[1].section.pending).toBe(2);
    expect(rows[1].permission).toBe("view_expression");
    expect(rows[1].href).toBe("/guonopedia/expressions");
    expect(rows[6].permission).toBe("view_folktale");
    expect(rows[6].href).toBe("/guonopedia/folktales");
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

  it("reads alternate expression health keys", () => {
    const alternate = {
      expressions: {
        total: 7,
        approved: 4,
        pending: 2,
        rejected: 1,
        lastAdded: null,
        lastAddedLabel: null,
      },
    } as unknown as ContentHealth;

    const row = getHealthRows(alternate).find(
      (item) => item.key === "expressionHealth",
    );

    expect(row?.section.count).toBe(7);
    expect(row?.section.pending).toBe(2);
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

  it("sums only active class application stages into open applications", () => {
    const classApplication: ClassApplicationStats = {
      total: 30,
      applied: 2,
      matched: 3,
      placementTestDone: 4,
      contacted: 5,
      trailDone: 1,
      cancelled: 6,
      declined: 7,
      enrolled: 8,
    };

    expect(getOpenClassApplications(classApplication)).toBe(15);
    expect(getOpenClassApplications(undefined)).toBe(0);
  });

  it("normalizes class application payloads defensively", () => {
    const normalized = normalizeClassApplicationStats({
      applied: "3" as unknown as number,
      matched: -2,
      placementTestDone: Number.NaN,
      contacted: undefined,
      trailDone: 4,
    });

    expect(normalized).toEqual({
      total: 7,
      applied: 3,
      matched: 0,
      placementTestDone: 0,
      contacted: 0,
      cancelled: 0,
      trailDone: 4,
      enrolled: 0,
      declined: 0,
    });
    expect(normalizeClassApplicationStats({ total: 12, applied: 5 }).total).toBe(
      12,
    );
  });

  it("normalizes support ticket payloads and reports open tickets", () => {
    const payload: SupportTicketStats = {
      total: 20,
      open: 4,
      inProgress: 6,
      resolved: 5,
      closed: 5,
    };

    expect(getOpenSupportTickets(payload)).toBe(4);
    expect(getOpenSupportTickets(undefined)).toBe(0);
    expect(normalizeSupportTicketStats({ open: 2, closed: 3 })).toEqual({
      total: 5,
      open: 2,
      inProgress: 0,
      resolved: 0,
      closed: 3,
    });
    expect(
      normalizeSupportTicketStats({
        open: -1,
        inProgress: Number.NaN,
        resolved: 2.5,
      }),
    ).toEqual({
      total: 2.5,
      open: 0,
      inProgress: 0,
      resolved: 2.5,
      closed: 0,
    });
  });
});

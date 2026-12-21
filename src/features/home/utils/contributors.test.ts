import { describe, expect, it } from "vitest";
import type { ContributorsSummary } from "../types";
import {
  getContributorPieSegments,
  summarizeContributorApplications,
} from "./contributors";

describe("summarizeContributorApplications", () => {
  it("returns zeros and no groups when summary is missing", () => {
    const overview = summarizeContributorApplications(undefined);

    expect(overview.total).toBe(0);
    expect(overview.counts).toEqual({
      pending: 0,
      approved: 0,
      rejected: 0,
      suspended: 0,
    });
    expect(overview.statusSegments).toEqual([]);
    expect(overview.groups).toEqual([]);
    expect(overview.hasBreakdown).toBe(false);
  });

  it("aggregates statuses and scopes, sorting groups by volume", () => {
    const summary: ContributorsSummary = {
      total: 17,
      breakdown: [
        { scope: "dictionary", status: "approved", count: 4 },
        { scope: "dictionary", status: "pending", count: 2 },
        { scope: "customs", status: "pending", count: 5 },
        { scope: "customs", status: "approved", count: 1 },
        { scope: null, status: "rejected", count: 3 },
        { scope: "name", status: "suspended", count: 2 },
      ],
    };

    const overview = summarizeContributorApplications(summary);

    expect(overview.total).toBe(17);
    expect(overview.hasBreakdown).toBe(true);
    expect(overview.counts).toEqual({
      pending: 7,
      approved: 5,
      rejected: 3,
      suspended: 2,
    });
    expect(overview.statusSegments.map((item) => item.status)).toEqual([
      "pending",
      "approved",
      "rejected",
      "suspended",
    ]);
    expect(overview.groups.map((group) => group.scope)).toEqual([
      "customs",
      "dictionary",
      null,
      "name",
    ]);
    expect(overview.groups[0]).toEqual({
      scope: "customs",
      total: 6,
      statuses: [
        { status: "pending", count: 5 },
        { status: "approved", count: 1 },
      ],
    });
  });

  it("normalizes status casing, clamps negative counts and keeps unknown statuses", () => {
    const summary: ContributorsSummary = {
      total: 0,
      breakdown: [
        { scope: "dictionary", status: " Pending ", count: 2 },
        { scope: "dictionary", status: "flagged", count: 1 },
        { scope: "dictionary", status: "approved", count: -4 },
      ],
    };

    const overview = summarizeContributorApplications(summary);

    expect(overview.total).toBe(3);
    expect(overview.counts.pending).toBe(2);
    expect(overview.counts.approved).toBe(0);
    expect(overview.statuses.map((item) => item.status)).toEqual([
      "pending",
      "approved",
      "rejected",
      "suspended",
      "flagged",
    ]);
    expect(overview.statusSegments.map((item) => item.status)).toEqual([
      "pending",
      "flagged",
    ]);
    expect(overview.groups[0].statuses).toEqual([
      { status: "pending", count: 2 },
      { status: "approved", count: 0 },
      { status: "flagged", count: 1 },
    ]);
  });

  it("builds pie segments with counts and percentages summing to 100", () => {
    const overview = summarizeContributorApplications({
      total: 17,
      breakdown: [
        { scope: "dictionary", status: "pending", count: 5 },
        { scope: "dictionary", status: "approved", count: 3 },
        { scope: "customs", status: "rejected", count: 1 },
        { scope: "customs", status: "suspended", count: 1 },
      ],
    });

    const segments = getContributorPieSegments(overview);

    expect(segments).toEqual([
      { status: "pending", count: 5, percentage: 50 },
      { status: "approved", count: 3, percentage: 30 },
      { status: "rejected", count: 1, percentage: 10 },
      { status: "suspended", count: 1, percentage: 10 },
    ]);
    expect(
      segments.reduce((sum, segment) => sum + segment.percentage, 0),
    ).toBeCloseTo(100);
  });

  it("returns zeroed pie segments when there are no applications", () => {
    const segments = getContributorPieSegments(
      summarizeContributorApplications(undefined),
    );

    expect(segments).toEqual([
      { status: "pending", count: 0, percentage: 0 },
      { status: "approved", count: 0, percentage: 0 },
      { status: "rejected", count: 0, percentage: 0 },
      { status: "suspended", count: 0, percentage: 0 },
    ]);
  });
});

import { describe, expect, it } from "vitest";
import {
  buildClassApplicationBreakdown,
  buildPlatformBreakdown,
  buildSupportTicketBreakdown,
} from "./breakdowns";

describe("dashboard breakdown view models", () => {
  it("exposes every class application stage including zeros", () => {
    const breakdown = buildClassApplicationBreakdown({
      total: 3,
      applied: 2,
      matched: 0,
      placementTestDone: 0,
      contacted: 1,
      cancelled: 0,
      trailDone: 0,
      enrolled: 0,
      declined: 0,
    });

    expect(breakdown?.total).toBe(3);
    expect(
      Object.fromEntries(
        breakdown!.metrics.map((metric) => [metric.key, metric.value]),
      ),
    ).toEqual({
      applied: 2,
      contacted: 1,
      placementTestDone: 0,
      matched: 0,
      trailDone: 0,
      enrolled: 0,
      cancelled: 0,
      declined: 0,
    });
  });

  it("exposes every support ticket status including zeros", () => {
    const breakdown = buildSupportTicketBreakdown({
      total: 22,
      open: 14,
      inProgress: 3,
      resolved: 4,
      closed: 1,
    });

    expect(breakdown?.total).toBe(22);
    expect(
      Object.fromEntries(
        breakdown!.metrics.map((metric) => [metric.key, metric.value]),
      ),
    ).toEqual({
      open: 14,
      inProgress: 3,
      resolved: 4,
      closed: 1,
    });
  });

  it("aggregates platform registrations and handles null platforms", () => {
    const breakdown = buildPlatformBreakdown([
      { platform: null, total: "67" },
      { platform: "mobile", total: "10" },
      { platform: "web", total: "29" },
    ]);

    expect(breakdown?.total).toBe(106);
    expect(
      breakdown?.metrics.map((metric) => ({
        platform: metric.platform,
        value: metric.value,
      })),
    ).toEqual([
      { platform: null, value: 67 },
      { platform: "web", value: 29 },
      { platform: "mobile", value: 10 },
    ]);
  });

  it("returns null when a breakdown dataset is missing", () => {
    expect(buildClassApplicationBreakdown(undefined)).toBeNull();
    expect(buildSupportTicketBreakdown(undefined)).toBeNull();
    expect(buildPlatformBreakdown(undefined)).toBeNull();
    expect(buildPlatformBreakdown([])).toBeNull();
  });
});

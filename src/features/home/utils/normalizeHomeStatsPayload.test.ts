import { describe, expect, it } from "vitest";
import { normalizeHomeStatsPayload } from "./normalizeHomeStatsPayload";

const operationalPayload = {
  classApplication: {
    total: 3,
    applied: 2,
    matched: 0,
    placementTestDone: 0,
    contacted: 1,
    cancelled: 0,
    trailDone: 0,
    enrolled: 0,
    declined: 0,
  },
  supportTicket: {
    total: 22,
    open: 14,
    inProgress: 3,
    resolved: 4,
    closed: 1,
  },
  registrationByPlatform: [
    { platform: null, total: "67" },
    { platform: "mobile", total: "10" },
    { platform: "web", total: "29" },
  ],
};

describe("normalizeHomeStatsPayload", () => {
  it("unwraps data and preserves top-level operational breakdowns", () => {
    const stats = normalizeHomeStatsPayload({ data: operationalPayload });

    expect(stats?.classApplication).toEqual(operationalPayload.classApplication);
    expect(stats?.supportTicket).toEqual(operationalPayload.supportTicket);
    expect(stats?.registrationByPlatform).toEqual(
      operationalPayload.registrationByPlatform,
    );
  });

  it("falls back to operational breakdowns nested inside stats", () => {
    const stats = normalizeHomeStatsPayload({
      data: { stats: operationalPayload },
    });

    expect(stats?.classApplication).toEqual(operationalPayload.classApplication);
    expect(stats?.supportTicket).toEqual(operationalPayload.supportTicket);
    expect(stats?.registrationByPlatform).toEqual(
      operationalPayload.registrationByPlatform,
    );
    expect(stats?.stats).toEqual(operationalPayload);
  });

  it("distinguishes missing breakdowns from zeros", () => {
    const stats = normalizeHomeStatsPayload({
      data: {
        classApplication: { total: 0 },
        registrationByPlatform: [],
      },
    });

    expect(stats?.classApplication).toEqual({ total: 0 });
    expect(stats?.supportTicket).toBeUndefined();
    expect(stats?.registrationByPlatform).toEqual([]);
  });

  it("returns undefined for non-object payloads", () => {
    expect(normalizeHomeStatsPayload(null)).toBeUndefined();
    expect(normalizeHomeStatsPayload("not-an-object")).toBeUndefined();
    expect(normalizeHomeStatsPayload([])).toBeUndefined();
    expect(normalizeHomeStatsPayload({ data: "bad" })).toBeUndefined();
  });
});

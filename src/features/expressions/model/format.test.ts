import { describe, expect, it } from "vitest";
import {
  formatDateTime,
  formatDuration,
  formatNumber,
  humanizeValue,
} from "./format";

describe("formatDuration", () => {
  it("formats seconds as minutes and zero-padded seconds", () => {
    expect(formatDuration(0)).toBe("0:00");
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(125.6)).toBe("2:06");
  });

  it("returns null for missing or invalid values", () => {
    expect(formatDuration(null)).toBeNull();
    expect(formatDuration(undefined)).toBeNull();
    expect(formatDuration(Number.NaN)).toBeNull();
  });
});

describe("formatNumber", () => {
  it("formats numeric values and handles missing values", () => {
    expect(formatNumber(1234)).toBe("1,234");
    expect(formatNumber(null)).toBeTruthy();
  });
});

describe("humanizeValue", () => {
  it("turns enum values into title-cased words", () => {
    expect(humanizeValue("placement_test_done")).toBe("Placement Test Done");
    expect(humanizeValue(null)).toBeTruthy();
  });
});

describe("formatDateTime", () => {
  it("formats valid timestamps in UTC", () => {
    expect(formatDateTime("2024-01-02T15:04:05.000Z")).toBe(
      "02 Jan 2024, 15:04",
    );
  });

  it("returns invalid inputs unchanged and handles missing values", () => {
    expect(formatDateTime("not-a-date")).toBe("not-a-date");
    expect(formatDateTime(null)).toBeTruthy();
  });
});

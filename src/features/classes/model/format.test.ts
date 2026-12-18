import { describe, expect, it } from "vitest";
import {
  classGoalsLabels,
  classOptionLabel,
  formatDateTime,
} from "./format";

const fallbackT = (_key: string, fallback?: string) => fallback ?? _key;

describe("formatDateTime", () => {
  it("formats valid timestamps in UTC", () => {
    expect(formatDateTime("2024-01-02T15:04:05.000Z")).toBe(
      "02 Jan 2024, 15:04",
    );
  });

  it("returns invalid inputs unchanged and handles missing values", () => {
    expect(formatDateTime("bad-date")).toBe("bad-date");
    expect(formatDateTime(null)).toBeTruthy();
  });
});

describe("classOptionLabel", () => {
  it("maps known values to their translation keys", () => {
    const keyT = (key: string) => key;
    expect(classOptionLabel("whoFor", "my_child", keyT)).toBe(
      "classes.options.whoFor.myChild",
    );
    expect(classOptionLabel("urhoboLevel", "speak_a_little", keyT)).toBe(
      "classes.options.urhoboLevel.speakALittle",
    );
    expect(classOptionLabel("dialect", "warri", keyT)).toBe(
      "classes.options.dialect.warri",
    );
    expect(
      classOptionLabel("preferredSessionTime", "weekend_only", keyT),
    ).toBe("classes.options.preferredSessionTime.weekendOnly");
  });

  it("humanizes unknown values and handles empty values", () => {
    expect(classOptionLabel("dialect", "some_place", fallbackT)).toBe(
      "Some Place",
    );
    expect(classOptionLabel("dialect", null, fallbackT)).toBeTruthy();
    expect(classOptionLabel("dialect", "", fallbackT)).toBeTruthy();
  });
});

describe("classGoalsLabels", () => {
  it("joins translated goals with commas", () => {
    const keyT = (key: string) => key;
    expect(classGoalsLabels(["teach_kids", "work_culture"], keyT)).toBe(
      "classes.options.goals.teachKids, classes.options.goals.workCulture",
    );
  });

  it("returns a placeholder for empty or missing goals", () => {
    expect(classGoalsLabels([], fallbackT)).toBeTruthy();
    expect(classGoalsLabels(null, fallbackT)).toBeTruthy();
  });
});

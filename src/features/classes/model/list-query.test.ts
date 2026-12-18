import { describe, expect, it } from "vitest";
import {
  CLASS_APPLICATION_STATUSES,
  isClassApplicationStatus,
} from "./constants";
import {
  classesListHref,
  parseClassApplicationsQuery,
} from "./list-query";

describe("parseClassApplicationsQuery", () => {
  it("defaults to page 1 without a status or search", () => {
    expect(parseClassApplicationsQuery({})).toEqual({
      page: 1,
      status: "",
      search: "",
    });
  });

  it("keeps a supported status, trims search, and keeps a positive page", () => {
    expect(
      parseClassApplicationsQuery({
        page: "4",
        status: "enrolled",
        search: "  Efe  ",
      }),
    ).toEqual({
      page: 4,
      status: "enrolled",
      search: "Efe",
    });
  });

  it.each(["0", "-2", "abc"])("falls back to page 1 for %s", (page) => {
    expect(parseClassApplicationsQuery({ page }).page).toBe(1);
  });

  it("drops unsupported statuses", () => {
    expect(parseClassApplicationsQuery({ status: "unknown" }).status).toBe("");
  });
});

describe("isClassApplicationStatus", () => {
  it("accepts all eight documented statuses", () => {
    expect(CLASS_APPLICATION_STATUSES).toEqual([
      "applied",
      "contacted",
      "placement_test_done",
      "matched",
      "trial_done",
      "enrolled",
      "declined",
      "cancelled",
    ]);
    for (const status of CLASS_APPLICATION_STATUSES) {
      expect(isClassApplicationStatus(status)).toBe(true);
    }
  });

  it("rejects unknown statuses", () => {
    expect(isClassApplicationStatus("pending")).toBe(false);
    expect(isClassApplicationStatus("")).toBe(false);
  });
});

describe("classesListHref", () => {
  it("includes search, status, and page", () => {
    expect(
      classesListHref({
        search: "Efe Okoro",
        status: "trial_done",
        page: 2,
      }),
    ).toBe("/classes?search=Efe+Okoro&status=trial_done&page=2");
  });

  it("omits empty search and status and defaults invalid pages to 1", () => {
    expect(classesListHref({ search: "", status: "", page: 0 })).toBe(
      "/classes?page=1",
    );
  });
});

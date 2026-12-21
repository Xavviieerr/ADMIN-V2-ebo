import { describe, expect, it } from "vitest";
import { buildRegionFieldState } from "./region-field";

describe("buildRegionFieldState", () => {
  it("trims and de-duplicates preset options", () => {
    const state = buildRegionFieldState({
      value: "",
      regions: [
        { id: "1", name: " Delta " },
        { id: "2", name: "delta" },
        { id: "3", name: "Ughelli" },
      ],
      hasLoadError: false,
    });

    expect(state.options).toEqual(["Delta", "Ughelli"]);
    expect(state.legacyValue).toBeNull();
    expect(state.useTextFallback).toBe(false);
  });

  it("keeps a legacy value selectable during edit", () => {
    const state = buildRegionFieldState({
      value: "Old Community",
      regions: [{ id: "1", name: "Delta" }],
      hasLoadError: false,
    });

    expect(state.legacyValue).toBe("Old Community");
    expect(state.useTextFallback).toBe(false);
  });

  it("does not add a legacy option when the value matches a preset", () => {
    const state = buildRegionFieldState({
      value: "Delta",
      regions: [{ id: "1", name: " Delta " }],
      hasLoadError: false,
    });

    expect(state.legacyValue).toBeNull();
  });

  it("falls back to free text when regions fail to load", () => {
    const state = buildRegionFieldState({
      value: "Old Community",
      regions: [],
      hasLoadError: true,
    });

    expect(state.useTextFallback).toBe(true);
  });

  it("falls back to free text when no presets are returned", () => {
    const state = buildRegionFieldState({
      value: "",
      regions: [],
      hasLoadError: false,
    });

    expect(state.useTextFallback).toBe(true);
  });
});

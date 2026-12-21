import { describe, expect, it } from "vitest";
import { normalizeProvinceNames } from "./provinces";

describe("normalizeProvinceNames", () => {
  it("trims, drops blanks, and de-duplicates case-insensitively", () => {
    expect(
      normalizeProvinceNames([
        { id: "1", name: " Delta " },
        { id: "2", name: "delta" },
        { id: "3", name: "   " },
        { id: "4", name: "Ughelli " },
      ]),
    ).toEqual(["Delta", "Ughelli"]);
  });

  it("returns an empty list for no options", () => {
    expect(normalizeProvinceNames([])).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import type { ExpressionStats } from "@/features/expressions/model/types";
import { buildThemeUsageCounts, themeUsageCount } from "./usage";

const stats: ExpressionStats = {
  byStatus: {},
  liveByKind: {},
  topThemes: [{ slug: " Proverbs ", name: "Proverbs", count: 12 }],
  totalViews: 0,
  totalPlays: 0,
  liveWithAudio: 0,
};

describe("theme usage counts", () => {
  it("joins themes to topThemes by trimmed, case-insensitive slug", () => {
    const counts = buildThemeUsageCounts(stats);
    expect(themeUsageCount({ slug: "proverbs" }, counts)).toBe(12);
    expect(themeUsageCount({ slug: "PROVERBS" }, counts)).toBe(12);
    expect(themeUsageCount({ slug: "  proverbs  " }, counts)).toBe(12);
  });

  it("returns null for themes missing from topThemes instead of zero", () => {
    const counts = buildThemeUsageCounts(stats);
    expect(themeUsageCount({ slug: "family" }, counts)).toBeNull();
  });

  it("returns null when stats are unavailable or errored", () => {
    expect(
      themeUsageCount({ slug: "proverbs" }, buildThemeUsageCounts(null)),
    ).toBeNull();
    expect(
      themeUsageCount(
        { slug: "proverbs" },
        buildThemeUsageCounts(stats, "Failed to load stats"),
      ),
    ).toBeNull();
  });
});

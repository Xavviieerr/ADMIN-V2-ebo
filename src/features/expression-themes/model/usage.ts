import type { ExpressionStats } from "@/features/expressions/model/types";
import type { ExpressionTheme } from "./types";

function normalizeSlug(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

/**
 * `stats.topThemes` is a top-N list, so a theme missing from it cannot be
 * reported as having zero expressions. Returns null when stats are missing or
 * failed to load.
 */
export function buildThemeUsageCounts(
  stats: ExpressionStats | null | undefined,
  statsError?: string,
): Map<string, number> | null {
  if (statsError || !stats || !Array.isArray(stats.topThemes)) return null;

  const counts = new Map<string, number>();
  for (const entry of stats.topThemes) {
    const slug = normalizeSlug(entry?.slug);
    if (!slug || counts.has(slug)) continue;
    const count = Number(entry.count);
    counts.set(slug, Number.isFinite(count) ? count : 0);
  }
  return counts;
}

export function themeUsageCount(
  theme: Pick<ExpressionTheme, "slug">,
  counts: Map<string, number> | null,
): number | null {
  if (!counts) return null;
  const slug = normalizeSlug(theme.slug);
  if (!slug || !counts.has(slug)) return null;
  return counts.get(slug) ?? null;
}

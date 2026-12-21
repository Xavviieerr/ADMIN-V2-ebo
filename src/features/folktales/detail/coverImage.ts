/**
 * Normalizes the folktale cover image field. The API type is `string | null`,
 * but legacy or wrapped payloads can arrive as an object with one of the common
 * URL keys, so the detail views resolve both shapes defensively.
 */
export function resolveCoverImageUrl(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of [
      "url",
      "imageUrl",
      "src",
      "original",
      "path",
      "secureUrl",
    ]) {
      const candidate = record[key];
      if (typeof candidate === "string" && candidate.trim()) {
        return candidate.trim();
      }
    }
  }

  return null;
}

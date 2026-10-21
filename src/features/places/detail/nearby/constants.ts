// Nearby-search vocabulary verified against GET /places/nearby.
// `type` is required (omitting it 500s); `category` only applies to business
// profiles; radius/latitude/longitude are required.

export const NEARBY_RADIUS_OPTIONS = ["5", "10", "25", "50", "100"];
export const NEARBY_PAGE_SIZE = 6;

export const NEARBY_ERROR_FALLBACKS: Record<string, string> = {
  "places.nearby.failed": "Failed to load nearby places",
  "places.nearby.unavailable":
    "Nearby places are temporarily unavailable. The search service returned an error.",
};

/**
 * Coordinates the backend can actually use. `0` is rejected server-side (falsy
 * check → 400 "required"), so it cannot be an origin either.
 */
export function toCoordinate(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return null;
  return String(num);
}

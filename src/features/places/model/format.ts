import type { PlaceLocation } from "./types";

/** "City, State, Country" with empty parts removed. */
export function formatPlaceLocation(
  location: Pick<PlaceLocation, "city" | "state" | "country"> | null | undefined,
): string {
  return [location?.city, location?.state, location?.country]
    .filter(Boolean)
    .join(", ");
}

import type { SingleWord } from "../lib";

/**
 * The API returns both top-level reviews and nested replies in `wordRatings`.
 * Review counts should only include the top-level entries.
 */
export function countMainReviews(
  ratings: SingleWord["wordRatings"] | undefined,
): number {
  return (ratings ?? []).filter((item) => item.parentId == null).length;
}

import type { OwnershipClaim } from "../model/types";

// GET /places/claims returns only `businessProfileId` — there is no place id
// or place name on a claim today, and there is no "business profile by id"
// endpoint to join against. Rather than inventing a relationship, the UI:
//   1. Renders `claim.place` when the backend eventually embeds it (typed in
//      model/types.ts as optional), linking to the place when an id exists.
//   2. Otherwise falls back to showing the business profile id, which is the
//      only real identifier we have.
// No extra requests are made to resolve place names.

export type ClaimPlaceInfo = {
  /** Present only when the claim embeds a place with a usable id. */
  placeId: string | null;
  /** Human-readable place name, or null when unknown. */
  placeName: string | null;
  /** True when we can link to a place detail page. */
  isLinkable: boolean;
};

export function resolveClaimPlace(claim: OwnershipClaim): ClaimPlaceInfo {
  const place = claim.place ?? null;
  const placeId = place?.id ?? null;
  const placeName = place?.name?.trim() ? place.name : null;
  return {
    placeId,
    placeName,
    isLinkable: Boolean(placeId),
  };
}

/** Text shown in the "Place" column: name when known, id when linkable,
 *  otherwise the business profile id as the honest fallback. */
export function claimPlaceLabel(claim: OwnershipClaim): string {
  const { placeId, placeName } = resolveClaimPlace(claim);
  if (placeName) return placeName;
  if (placeId) return placeId;
  return claim.businessProfileId || "—";
}

/** Claimant display name: username, else email, else raw user id. */
export function claimClaimantLabel(claim: OwnershipClaim): string {
  return claim.user?.username ?? claim.user?.email ?? claim.userId ?? "—";
}

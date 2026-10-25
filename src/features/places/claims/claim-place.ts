import type { OwnershipClaim } from "../model/types";

// Current claim responses embed the owning place at
// `businessProfile.place` (`{ id, name }`). Older/untyped responses may expose
// it at the top level, so both locations are supported. No extra requests are
// made to resolve place names.

export type ClaimPlaceInfo = {
  /** Present when the claim embeds a place with a usable id. */
  placeId: string | null;
  /** Human-readable place name, or null when unknown. */
  placeName: string | null;
  /** True when we can link to a place detail page. */
  isLinkable: boolean;
};

/** Business-profile id, preferring the embedded profile from current responses. */
export function claimBusinessProfileId(claim: OwnershipClaim): string {
  return claim.businessProfile?.id ?? claim.businessProfileId ?? "";
}

export function resolveClaimPlace(claim: OwnershipClaim): ClaimPlaceInfo {
  const place = claim.businessProfile?.place ?? claim.place ?? null;
  const placeId = place?.id ?? null;
  const placeName = place?.name?.trim() ? place.name.trim() : null;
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
  return claimBusinessProfileId(claim) || "—";
}

/** Claimant display name: username, else email, else raw user id. */
export function claimClaimantLabel(claim: OwnershipClaim): string {
  return claim.user?.username ?? claim.user?.email ?? claim.userId ?? "—";
}

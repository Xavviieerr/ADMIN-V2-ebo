import type { ContributorScopeRecord } from "../types";

type ContributorScopesPayload =
  | { data?: ContributorScopeRecord[] | { items?: ContributorScopeRecord[] } }
  | undefined;

/**
 * The scopes endpoint has been observed returning either a bare array or an
 * `{ items }` envelope. Normalise both shapes in one place.
 */
export function extractContributorScopes(
  payload: ContributorScopesPayload,
): ContributorScopeRecord[] {
  const data = payload?.data;
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return Array.isArray(data.items) ? data.items : [];
}

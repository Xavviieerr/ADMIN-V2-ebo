import { SCOPE_CONTRIBUTION_SCOPES } from "./scope-contributions/types";
import type { ContributorScopeRecord } from "../types";

type ContributorScopesPayload =
  | { data?: ContributorScopeRecord[] | { items?: ContributorScopeRecord[] } }
  | undefined;

const AVAILABLE_SCOPES = new Set<string>(SCOPE_CONTRIBUTION_SCOPES);

/**
 * The scopes endpoint has been observed returning either a bare array or an
 * `{ items }` envelope. Normalise both shapes in one place and only expose
 * scopes that are currently contributable.
 */
export function extractContributorScopes(
  payload: ContributorScopesPayload,
): ContributorScopeRecord[] {
  const data = payload?.data;
  if (!data) return [];
  const items = Array.isArray(data)
    ? data
    : Array.isArray(data.items)
      ? data.items
      : [];
  return items.filter(
    (item) => item.scope != null && AVAILABLE_SCOPES.has(item.scope),
  );
}

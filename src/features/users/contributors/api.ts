import { authorizedFetch } from "@/features/auth/utils/authorizedFetch";
import { BASE_URL } from "@/utils/constants";
import type { Contributor, ContributorScopeRecord } from "../types";
import { extractContributorScopes } from "./utils";

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = await response.json();
    const message = body?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message) return message;
  } catch {
    // Ignore unreadable error bodies and use the caller's fallback.
  }
  return fallback;
}

async function getEnvelopeData<T>(
  path: string,
  token: string | null,
  fallback: string,
): Promise<T> {
  if (!token) throw new Error(`Missing access token for ${path}: redirect to login`);

  const response = await authorizedFetch(`${BASE_URL}${path}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, fallback));
  }

  const body = await response.json();
  return body?.data as T;
}

export async function fetchContributorForServer(
  contributorId: string,
  token: string | null,
): Promise<Contributor> {
  return getEnvelopeData<Contributor>(
    `/contributors/${encodeURIComponent(contributorId)}`,
    token,
    "Failed to load contributor",
  );
}

export async function fetchContributorScopesForServer(
  userId: string,
  token: string | null,
): Promise<ContributorScopeRecord[]> {
  const data = await getEnvelopeData<
    ContributorScopeRecord[] | { items?: ContributorScopeRecord[] }
  >(
    `/contributors/${encodeURIComponent(userId)}/scopes`,
    token,
    "Failed to load scopes",
  );
  return extractContributorScopes({ data });
}

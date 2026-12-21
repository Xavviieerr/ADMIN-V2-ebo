import { authorizedFetch } from "@/features/auth/utils/authorizedFetch";
import { BASE_URL } from "@/utils/constants";
import type { ProvinceOption } from "../utils/provinces";

export const PROVINCES_PATH = "/provinces/all?page=1&limit=100";

function extractProvinceCandidates(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;

  if (raw && typeof raw === "object" && Array.isArray((raw as { items?: unknown }).items)) {
    return (raw as { items: unknown[] }).items;
  }

  return [];
}

function unwrapEnvelope(body: unknown): unknown {
  if (
    body &&
    typeof body === "object" &&
    "data" in body &&
    (body as { data?: unknown }).data !== undefined
  ) {
    return (body as { data?: unknown }).data;
  }

  return body;
}

/**
 * Loads province options from `/provinces/all`. Accepts either a plain list
 * or an `{ items }` wrapper and returns an empty list for malformed payloads.
 */
export async function fetchProvinces(
  token: string | null | undefined,
): Promise<ProvinceOption[]> {
  if (!token) {
    throw new Error(`Missing access token for ${PROVINCES_PATH}: redirect to login`);
  }

  const res = await authorizedFetch(`${BASE_URL}${PROVINCES_PATH}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to load regions");
  }

  let body: unknown = null;
  try {
    const text = await res.text();
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  return extractProvinceCandidates(unwrapEnvelope(body))
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as { id?: unknown; name?: unknown };
      if (typeof record.name !== "string" || !record.name.trim()) return null;
      return {
        id: typeof record.id === "string" ? record.id : record.name,
        name: record.name,
      };
    })
    .filter((item): item is ProvinceOption => item !== null);
}

import { authorizedFetch } from "@/features/auth/utils/authorizedFetch";
import { BASE_URL } from "@/utils/constants";
import { ExpressionsApiError, readJsonSafe, throwForResponse } from "./errors";

export type ApiToken = string | null | undefined;

function authHeaders(token: ApiToken): HeadersInit {
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}

function missingTokenError(path: string) {
  return new Error(`Missing access token for ${path}: redirect to login`);
}

export async function apiGet<T>(
  path: string,
  token: ApiToken,
  fallback: string,
): Promise<T> {
  if (!token) throw missingTokenError(path);
  const res = await authorizedFetch(`${BASE_URL}${path}`, {
    method: "GET",
    headers: authHeaders(token),
  });
  if (!res.ok) await throwForResponse(res, path, fallback);
  const body = await readJsonSafe(res);
  return (body as { data: T } | null)?.data as T;
}

export async function apiSend<T>(
  path: string,
  method: "POST" | "PATCH" | "PUT",
  payload: unknown,
  token: ApiToken,
  fallback: string,
): Promise<T> {
  if (!token) throw missingTokenError(path);
  const res = await authorizedFetch(`${BASE_URL}${path}`, {
    method,
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) await throwForResponse(res, path, fallback);
  const body = await readJsonSafe(res);
  if (!body || typeof body !== "object" || !("data" in body)) {
    return undefined as T;
  }
  return (body as { data: T }).data;
}

export async function apiDelete(
  path: string,
  token: ApiToken,
  fallback: string,
): Promise<void> {
  if (!token) throw missingTokenError(path);
  const res = await authorizedFetch(`${BASE_URL}${path}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) await throwForResponse(res, path, fallback);
}

export { ExpressionsApiError };

import { authorizedFetch } from "@/features/auth/utils/authorizedFetch";
// Centralized HTTP for the Folktales feature.
// Server Components pass `await getServerAccessToken()`.
// Client handlers pass `tokenStorage.getAccessToken()` read INSIDE the handler.

import { BASE_URL } from "@/utils/constants";
import { FOLKTALE_IMAGE_UPLOAD_PATH } from "../model/constants";
import { isFolktaleImageTooLarge } from "../model/validation";
import { FolktalesApiError, readJsonSafe, throwForResponse } from "./errors";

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
  return (body as { data: T }).data;
}

export async function apiSend<T>(
  path: string,
  method: "POST" | "PATCH",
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
  return (body as { data: T }).data;
}

/** DELETE helper: handles 204/empty responses without JSON parsing. */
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

export type FolktaleImageSizes = {
  thumbnail: string;
  small: string;
  medium: string;
  large: string;
  original: string;
};

/**
 * Multipart image upload.
 *
 * `POST /folktales/image/upload` returns the raw sizes object (no `{data}`
 * envelope) and only reads the `imageFile` field, matching the customs
 * uploader's contract.
 */
export async function apiUploadFolktaleImage(
  file: File,
  token: ApiToken,
): Promise<FolktaleImageSizes> {
  if (!token) throw missingTokenError(FOLKTALE_IMAGE_UPLOAD_PATH);
  if (isFolktaleImageTooLarge(file)) {
    throw new FolktalesApiError(400, "Image must be 500 KB or smaller");
  }
  const form = new FormData();
  form.append("imageFile", file);
  const res = await authorizedFetch(`${BASE_URL}${FOLKTALE_IMAGE_UPLOAD_PATH}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    await throwForResponse(
      res,
      FOLKTALE_IMAGE_UPLOAD_PATH,
      "Failed to upload image",
    );
  }

  const body = await readJsonSafe(res);
  if (!body || typeof (body as FolktaleImageSizes).original !== "string") {
    throw new FolktalesApiError(
      500,
      "Image upload returned an unexpected response",
      body,
    );
  }
  return body as FolktaleImageSizes;
}

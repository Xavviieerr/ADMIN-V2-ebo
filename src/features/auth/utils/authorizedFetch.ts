import { tokenStorage } from "./tokenStorage";
import { expireSession, refreshAccessToken } from "./session";

const PUBLIC_AUTH_PATHS = [
  "/admin/login",
  "/auth/refresh",
  "/auth/verify-user",
  "/auth/enhanced-reset",
  "/auth/verify-reset-otp",
  "/auth/reset-password",
];

function isAuthEndpoint(url: string): boolean {
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

function withAuthorization(
  headersInit: HeadersInit | undefined,
  token: string | null | undefined,
): Headers {
  const headers = new Headers(headersInit);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return headers;
}

/**
 * Fetch wrapper for authenticated admin API requests.
 *
 * Server Components keep using the token resolved from cookies; middleware
 * refreshes it before rendering when the access token has expired.
 *
 * In the browser, a 401 triggers one shared refresh attempt, then one retry
 * with the fresh token. A failed refresh or a second 401 ends the session
 * through the same `expireSession` path used by AuthGuard.
 */
export async function authorizedFetch(
  input: string | URL,
  init: RequestInit = {},
): Promise<Response> {
  const url = typeof input === "string" ? input : input.toString();
  const isBrowser = typeof window !== "undefined";

  if (!isBrowser || isAuthEndpoint(url)) {
    return fetch(input, init);
  }

  const initialHeaders = new Headers(init.headers);
  if (!initialHeaders.has("Authorization")) {
    const accessToken = tokenStorage.getAccessToken();
    if (accessToken) {
      initialHeaders.set("Authorization", `Bearer ${accessToken}`);
    }
  }

  let response = await fetch(input, { ...init, headers: initialHeaders });
  if (response.status !== 401) return response;

  const refreshed = await refreshAccessToken();
  if (!refreshed) {
    expireSession();
    return response;
  }

  const refreshedToken = tokenStorage.getAccessToken();
  const retryHeaders = withAuthorization(init.headers, refreshedToken);
  response = await fetch(input, { ...init, headers: retryHeaders });

  if (response.status === 401) {
    expireSession();
  }

  return response;
}

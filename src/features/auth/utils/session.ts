import type { AppDispatch } from "@/store/store";
import { logOutAdmin } from "@/features/auth/store/authSlice";
import { tokenStorage } from "./tokenStorage";
import { clearPaginationState } from "@/utils/localStorage";
import { BASE_URL } from "@/utils/constants";

const LOGIN_PATH = "/login";
const AUTH_PATHS = new Set([LOGIN_PATH, "/forgot-password"]);
const AUTH_EVENT_KEY = "guono-admin:auth-event";
const PERSIST_ROOT_KEY = "persist:root";

export type AuthEventType = "expired" | "logout";

export function clearLocalSession(): void {
  tokenStorage.clear();
  clearPaginationState();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PERSIST_ROOT_KEY);
    } catch {
      // Storage can be blocked; cookie cleanup above is still authoritative.
    }
  }
}

export function performLogoutCleanup(dispatch: AppDispatch): void {
  broadcastAuthEvent("logout");
  clearLocalSession();
  dispatch(logOutAdmin());
}

let isRedirectingToLogin = false;

/**
 * Builds the login URL while preserving the page the user was on so login can
 * return them there. `URLSearchParams` handles the encoding.
 */
export function buildLoginRedirectUrl(
  pathname: string,
  search = "",
  reason?: "expired",
): string {
  const params = new URLSearchParams();
  const from = `${pathname}${search}`;

  if (from && from !== LOGIN_PATH) params.set("from", from);
  if (reason === "expired") params.set("expired", "1");

  const query = params.toString();
  return query ? `${LOGIN_PATH}?${query}` : LOGIN_PATH;
}

/**
 * Hard-navigates to the login page. A hard redirect is intentional: it drops
 * every in-memory cache/query and cannot be undone with the back button.
 * Repeated calls (for example, several requests failing at once) are ignored.
 */
export function redirectToLogin(reason?: "expired"): void {
  if (typeof window === "undefined" || isRedirectingToLogin) return;

  const { pathname, search } = window.location;
  if (AUTH_PATHS.has(pathname)) return;

  isRedirectingToLogin = true;
  window.location.replace(buildLoginRedirectUrl(pathname, search, reason));
}

export function broadcastAuthEvent(type: AuthEventType): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      AUTH_EVENT_KEY,
      JSON.stringify({ type, at: Date.now() }),
    );
  } catch {
    // Best effort: the current tab still clears its own session.
  }
}

export function parseAuthEvent(value: string | null): AuthEventType | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return null;
    const type = (parsed as { type?: unknown }).type;
    return type === "expired" || type === "logout" ? type : null;
  } catch {
    return null;
  }
}

export function subscribeToAuthEvents(
  handler: (type: AuthEventType) => void,
): () => void {
  if (typeof window === "undefined") return () => undefined;

  const listener = (event: StorageEvent) => {
    if (event.key !== AUTH_EVENT_KEY) return;
    const type = parseAuthEvent(event.newValue);
    if (type) handler(type);
  };

  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

/**
 * Clears local state and sends every tab to login with the one-shot
 * "session expired" notice. The current page is preserved in `from`.
 */
export function expireSession(): void {
  if (typeof window === "undefined") return;
  broadcastAuthEvent("expired");
  clearLocalSession();
  redirectToLogin("expired");
}

let refreshInFlight: Promise<boolean> | null = null;

function extractRefreshedTokens(body: unknown): {
  accessToken: string;
  refreshToken: string | null;
} | null {
  if (!body || typeof body !== "object") return null;

  const envelope = body as Record<string, unknown>;
  const candidate =
    envelope.data && typeof envelope.data === "object"
      ? (envelope.data as Record<string, unknown>)
      : envelope;

  const accessToken = candidate.accessToken;
  if (typeof accessToken !== "string" || !accessToken) return null;

  const refreshToken =
    typeof candidate.refreshToken === "string" && candidate.refreshToken
      ? candidate.refreshToken
      : null;

  return { accessToken, refreshToken };
}

/**
 * Single-flight refresh shared by every client request and AuthGuard.
 * Returns `true` only when a fresh access token was written to cookies.
 * Never redirects by itself; callers decide whether a failure ends the session.
 */
export function refreshAccessToken(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (refreshInFlight) return refreshInFlight;

  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return Promise.resolve(false);

  refreshInFlight = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) return false;

      const tokens = extractRefreshedTokens(await res.json().catch(() => null));
      if (!tokens) return false;

      tokenStorage.setTokens(
        tokens.accessToken,
        tokens.refreshToken ?? refreshToken,
      );
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

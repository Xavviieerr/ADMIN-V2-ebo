import { AppDispatch } from "@/store/store";
import { logOutAdmin } from "@/features/auth/store/authSlice";
import { tokenStorage } from "./tokenStorage";
import { clearPaginationState } from "@/utils/localStorage";

export function clearLocalSession(): void {
  tokenStorage.clear();
  clearPaginationState();
}

export function performLogoutCleanup(dispatch: AppDispatch): void {
  clearLocalSession();
  dispatch(logOutAdmin());
}

const LOGIN_PATH = "/login";
const AUTH_PATHS = new Set([LOGIN_PATH, "/forgot-password"]);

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

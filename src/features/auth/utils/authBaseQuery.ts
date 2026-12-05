import {
  BaseQueryFn,
  FetchArgs,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { BASE_URL } from "@/utils/constants";
import { logOutAdmin } from "@/features/auth/store/authSlice";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import {
  clearLocalSession,
  redirectToLogin,
} from "@/features/auth/utils/session";
import { refreshAPI } from "@/features/auth/services/authService";

/**
 * RTK Query base query factory that handles:
 * - Token injection into request headers
 * - Automatic token refresh on 401 responses (concurrency-safe)
 * - Full logout + cleanup + redirect to /login on refresh failure
 *
 * Usage in any RTK Query createApi:
 * ```ts
 * const apiSlice = createApi({
 *   baseQuery: createBaseQueryWithReauth(),
 *   ...
 * });
 * ```
 */
export function createBaseQueryWithReauth(): BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> {
  const baseQuery = fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers) => {
      const token = tokenStorage.getAccessToken();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  });

  // Concurrency-safe refresh: only one refresh in flight at a time
  let refreshPromise: Promise<boolean> | null = null;

  async function performRefresh(): Promise<boolean> {
    try {
      // Refresh token comes from the same authoritative cookie storage
      // as the access token injected in prepareHeaders above.
      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) return false;

      const data = await refreshAPI({ refreshToken });

      // Refreshed credentials go to cookies (the auth source of truth);
      // the user profile in Redux is untouched by a refresh.
      tokenStorage.setTokens(data.accessToken, data.refreshToken);

      return true;
    } catch {
      return false;
    }
  }

  const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
  > = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result.error && result.error.status === 401) {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const succeeded = await performRefresh();
          refreshPromise = null;
          return succeeded;
        })();
      }

      const refreshSucceeded = await refreshPromise;

      if (refreshSucceeded) {
        result = await baseQuery(args, api, extraOptions);

        // A refresh can succeed yet the retried request can still be
        // rejected (for example, the account was suspended). Treat that as
        // an expired session instead of leaving the UI stuck on errors.
        if (result.error && result.error.status === 401) {
          clearLocalSession();
          api.dispatch(logOutAdmin());
          redirectToLogin("expired");
        }
      } else {
        clearLocalSession();
        api.dispatch(logOutAdmin());
        redirectToLogin("expired");
      }
    }

    return result;
  };

  return baseQueryWithReauth;
}

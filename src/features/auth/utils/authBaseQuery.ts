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
  expireSession,
  refreshAccessToken,
} from "@/features/auth/utils/session";

/**
 * RTK Query base query factory that handles:
 * - Token injection into request headers
 * - Automatic token refresh on 401 responses (concurrency-safe)
 * - Full logout + cleanup + redirect to /login on refresh failure
 *
 * Uses the same single-flight refresh coordinator as `authorizedFetch` so
 * RTK Query requests and direct feature requests cannot race each other.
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

  const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
  > = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    if (result.error && result.error.status === 401) {
      const refreshSucceeded = await refreshAccessToken();

      if (refreshSucceeded) {
        result = await baseQuery(args, api, extraOptions);
      }

      if (!refreshSucceeded || (result.error && result.error.status === 401)) {
        clearLocalSession();
        api.dispatch(logOutAdmin());
        expireSession();
      }
    }

    return result;
  };

  return baseQueryWithReauth;
}

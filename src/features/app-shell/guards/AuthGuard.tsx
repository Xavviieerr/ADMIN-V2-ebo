"use client";

import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { isTokenExpired } from "@/features/auth/utils/jwt";
import {
  clearLocalSession,
  expireSession,
  refreshAccessToken,
  subscribeToAuthEvents,
} from "@/features/auth/utils/session";
import { useEffect, useState } from "react";
import GuonoLoader from "@/components/ui/GuonoLoader";

const SESSION_CHECK_INTERVAL_MS = 15_000;

function hasLiveAccessToken(): boolean {
  const accessToken = tokenStorage.getAccessToken();
  return Boolean(accessToken) && !isTokenExpired(accessToken as string);
}

function hasLiveRefreshToken(): boolean {
  const refreshToken = tokenStorage.getRefreshToken();
  return Boolean(refreshToken) && !isTokenExpired(refreshToken as string);
}

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  // Cookies are the single source of truth for authentication.
  // A valid cookie must never cause a redirect to /login just because
  // Redux state is empty (e.g. failed rehydration, cleared localStorage).
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    let checking = false;

    const checkSession = async () => {
      if (checking) return;
      checking = true;

      try {
        if (hasLiveAccessToken()) {
          if (!cancelled) setAuthenticated(true);
          return;
        }

        // The access token is past its exp. Attempt one shared refresh when
        // the refresh token is still usable; otherwise end the session.
        if (hasLiveRefreshToken()) {
          const refreshed = await refreshAccessToken();
          if (cancelled) return;
          if (refreshed && hasLiveAccessToken()) {
            setAuthenticated(true);
            return;
          }
        }

        if (!cancelled) {
          setAuthenticated(false);
          expireSession();
        }
      } finally {
        checking = false;
      }
    };

    void checkSession();

    const interval = window.setInterval(() => {
      void checkSession();
    }, SESSION_CHECK_INTERVAL_MS);

    const onFocus = () => {
      void checkSession();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkSession();
      }
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const unsubscribe = subscribeToAuthEvents((type) => {
      clearLocalSession();
      if (cancelled) return;
      setAuthenticated(false);
      if (type === "logout") {
        if (window.location.pathname !== "/login") {
          window.location.replace("/login");
        }
      } else {
        expireSession();
      }
    });

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribe();
    };
  }, []);

  if (authenticated !== true) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-[#18191f]"
        aria-busy="true"
      >
        <GuonoLoader />
      </div>
    );
  }

  return <>{children}</>;
}

"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import SplashScreen from "@/components/splash-screen";

const AUTH_ROUTES = new Set(["/login", "/forgot-password"]);

export default function AppShellSplash({
  children,
}: {
  children: React.ReactNode;
}) {
  const [splashDone, setSplashDone] = useState(false);
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.has(pathname);

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  // If the app boots on an auth page (for example, right after a session
  // expiry redirect), skip the splash entirely so login is shown immediately.
  useEffect(() => {
    if (isAuthRoute) setSplashDone(true);
  }, [isAuthRoute]);

  return (
    <>
      {!splashDone && !isAuthRoute && (
        <SplashScreen onComplete={handleSplashComplete} />
      )}
      {children}
    </>
  );
}

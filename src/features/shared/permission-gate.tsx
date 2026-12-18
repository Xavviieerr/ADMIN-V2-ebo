"use client";

import { usePermissions } from "@/hooks/usePermissions";

export default function PermissionGate({
  children,
  permission,
  fallback = null,
  loadingFallback = null,
}: {
  children: React.ReactNode;
  permission?: string;
  /** Rendered when the admin does not have the required permission. */
  fallback?: React.ReactNode;
  /** Rendered while admin permissions are still loading. Defaults to null. */
  loadingFallback?: React.ReactNode;
}) {
  const { isSuperAdmin, hasPermission, isLoading } = usePermissions();

  if (!permission || isSuperAdmin) return <>{children}</>;
  if (isLoading) return <>{loadingFallback}</>;
  if (!hasPermission(permission)) return <>{fallback}</>;

  return <>{children}</>;
}

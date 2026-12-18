"use client";

import PermissionPanel from "@/features/users/user-detail/components/permission-panel";
import { ADMIN_PERMISSION_CATEGORIES } from "@/features/users/constants";

export default function AdminPermissions({ userId }: { userId: string }) {
  return (
    <PermissionPanel
      userId={userId}
      categories={ADMIN_PERMISSION_CATEGORIES}
    />
  );
}

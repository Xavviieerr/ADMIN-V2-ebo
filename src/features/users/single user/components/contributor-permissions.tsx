"use client";

import PermissionPanel from "@/features/users/user-detail/components/permission-panel";
import { CONTRIBUTOR_PERMISSION_CATEGORIES } from "@/features/users/constants";

export default function ContributorPermissions({ userId }: { userId: string }) {
  return (
    <PermissionPanel
      userId={userId}
      categories={CONTRIBUTOR_PERMISSION_CATEGORIES}
    />
  );
}

"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PermissionPanel from "@/features/users/user-detail/components/permission-panel";
import { ADMIN_PERMISSION_CATEGORIES } from "@/features/users/constants";

export default function UserPermissionsPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const router = useRouter();

  return (
    <div className="min-h-screen p-4 md:p-6 text-white bg-[#18191f]">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-gray-400 hover:text-white"
      >
        <ArrowLeft className="h-5 w-5" />
        Back
      </Button>
      <PermissionPanel
        userId={userId}
        categories={ADMIN_PERMISSION_CATEGORIES}
      />
    </div>
  );
}

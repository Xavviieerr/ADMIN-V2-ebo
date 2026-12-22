import React from "react";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { NoAccessState, PermissionGate } from "@/features/shared";
import {
  normalizeSettingsCategory,
  SettingsFeature,
} from "@/features/settings";
import { SETTINGS_PERMISSIONS } from "@/types/permissions";

const SettingsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) => {
  const query = await searchParams;
  return (
    <PermissionGate
      permission={SETTINGS_PERMISSIONS.view}
      fallback={
        <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
          <NoAccessState />
        </div>
      }
      loadingFallback={
        <div className="flex h-full min-h-0 items-center justify-center bg-[#18191f]">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <SettingsFeature
        category={normalizeSettingsCategory(query.category)}
      />
    </PermissionGate>
  );
};

export default SettingsPage;

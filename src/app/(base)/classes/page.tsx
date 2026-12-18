import { ClassesListFeature } from "@/features/classes";
import { NoAccessState, PermissionGate } from "@/features/shared";
import { CLASS_PERMISSIONS } from "@/types/permissions";
import React from "react";

const ClassesPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; search?: string }>;
}) => {
  const query = await searchParams;
  return (
    <PermissionGate
      permission={CLASS_PERMISSIONS.view}
      fallback={
        <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
          <NoAccessState />
        </div>
      }
    >
      <ClassesListFeature searchParams={query} />
    </PermissionGate>
  );
};

export default ClassesPage;

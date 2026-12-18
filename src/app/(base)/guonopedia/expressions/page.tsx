import { ExpressionsListFeature } from "@/features/expressions";
import { NoAccessState, PermissionGate } from "@/features/shared";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";
import React from "react";

const GuonopediaExpressionsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    kind?: string;
    status?: string;
    language?: string;
    theme?: string;
    region?: string;
  }>;
}) => {
  const query = await searchParams;
  return (
    <PermissionGate
      permission={EXPRESSION_PERMISSIONS.view}
      fallback={
        <div className="h-full min-h-0 w-full overflow-y-auto bg-[#18191f] p-3 text-white sm:p-4 md:p-6 lg:p-8">
          <NoAccessState />
        </div>
      }
    >
      <ExpressionsListFeature searchParams={query} />
    </PermissionGate>
  );
};

export default GuonopediaExpressionsPage;

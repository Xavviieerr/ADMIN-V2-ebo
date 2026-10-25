import { AddCustomFeature } from "@/features/customs";
import { PermissionGate } from "@/features/shared";
import { CUSTOM_PERMISSIONS } from "@/features/customs/model/constants";
import React from "react";

const AddCustomPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) => {
  const { stage = "" } = await searchParams;

  return (
    <PermissionGate permission={CUSTOM_PERMISSIONS.create}>
      <AddCustomFeature stage={stage} />
    </PermissionGate>
  );
};

export default AddCustomPage;

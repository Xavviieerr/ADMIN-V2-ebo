import { AddFolktaleFeature } from "@/features/folktales";
import { PermissionGate } from "@/features/shared";
import { FOLKTALE_PERMISSIONS } from "@/features/folktales/model/constants";
import React from "react";

const AddFolktalePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) => {
  const { stage = "" } = await searchParams;

  return (
    <PermissionGate permission={FOLKTALE_PERMISSIONS.create}>
      <AddFolktaleFeature stage={stage} />
    </PermissionGate>
  );
};

export default AddFolktalePage;

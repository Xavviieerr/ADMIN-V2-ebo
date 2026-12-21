import { AddFolktaleFeature } from "@/features/folktales";
import { PermissionGate } from "@/features/shared";
import { FOLKTALE_PERMISSIONS } from "@/features/folktales/model/constants";
import { fetchFolktaleRegions } from "@/features/folktales/api/folktales";
import { getFolktalesErrorMessage } from "@/features/folktales/api/errors";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import React from "react";

function isMissingToken(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.message.startsWith("Missing access token")
  );
}

const AddFolktalePage = async ({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) => {
  const { stage = "" } = await searchParams;
  const token = await getServerAccessToken();

  let regions: ProvinceOption[] = [];
  let regionsLoadError: string | null = null;
  try {
    regions = await fetchFolktaleRegions(token);
  } catch (error) {
    if (isMissingToken(error)) throw error;
    regionsLoadError = getFolktalesErrorMessage(error, "Failed to load regions");
  }

  return (
    <PermissionGate permission={FOLKTALE_PERMISSIONS.create}>
      <AddFolktaleFeature
        stage={stage}
        regions={regions}
        regionsLoadError={regionsLoadError}
      />
    </PermissionGate>
  );
};

export default AddFolktalePage;

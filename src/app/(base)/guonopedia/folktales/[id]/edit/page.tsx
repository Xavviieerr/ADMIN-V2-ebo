import { EditFolktaleFeature } from "@/features/folktales";
import { PermissionGate } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import {
  fetchFolktaleDetail,
  fetchFolktaleRegions,
} from "@/features/folktales/api/folktales";
import {
  FolktalesApiError,
  getFolktalesErrorMessage,
} from "@/features/folktales/api/errors";
import { isUuid } from "@/features/folktales/model/list-query";
import { FOLKTALE_PERMISSIONS } from "@/features/folktales/model/constants";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import FolktaleLoadError from "@/features/folktales/components/FolktaleLoadError";
import { notFound } from "next/navigation";
import React from "react";

function isMissingToken(error: unknown): boolean {
  return (
    error instanceof Error &&
    error.message.startsWith("Missing access token")
  );
}

const EditFolktaleByIdPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const token = await getServerAccessToken();
  let initial: Awaited<ReturnType<typeof fetchFolktaleDetail>>;
  try {
    initial = await fetchFolktaleDetail(token, id);
  } catch (error) {
    if (error instanceof FolktalesApiError && error.isNotFound) notFound();
    return (
      <FolktaleLoadError
        message={getFolktalesErrorMessage(error, "Failed to fetch folktale")}
      />
    );
  }

  let regions: ProvinceOption[] = [];
  let regionsLoadError: string | null = null;
  try {
    regions = await fetchFolktaleRegions(token);
  } catch (error) {
    if (isMissingToken(error)) throw error;
    regionsLoadError = getFolktalesErrorMessage(error, "Failed to load regions");
  }

  return (
    <PermissionGate permission={FOLKTALE_PERMISSIONS.edit}>
      <EditFolktaleFeature
        initial={initial}
        regions={regions}
        regionsLoadError={regionsLoadError}
      />
    </PermissionGate>
  );
};

export default EditFolktaleByIdPage;

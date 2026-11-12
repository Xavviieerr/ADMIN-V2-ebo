import { EditFolktaleFeature } from "@/features/folktales";
import { PermissionGate } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchFolktaleDetail } from "@/features/folktales/api/folktales";
import {
  FolktalesApiError,
  getFolktalesErrorMessage,
} from "@/features/folktales/api/errors";
import { isUuid } from "@/features/folktales/model/list-query";
import { FOLKTALE_PERMISSIONS } from "@/features/folktales/model/constants";
import FolktaleLoadError from "@/features/folktales/components/FolktaleLoadError";
import { notFound } from "next/navigation";
import React from "react";

const EditFolktaleByIdPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const token = await getServerAccessToken();
  try {
    const initial = await fetchFolktaleDetail(token, id);
    return (
      <PermissionGate permission={FOLKTALE_PERMISSIONS.edit}>
        <EditFolktaleFeature initial={initial} />
      </PermissionGate>
    );
  } catch (error) {
    if (error instanceof FolktalesApiError && error.isNotFound) notFound();
    return (
      <FolktaleLoadError
        message={getFolktalesErrorMessage(error, "Failed to fetch folktale")}
      />
    );
  }
};

export default EditFolktaleByIdPage;

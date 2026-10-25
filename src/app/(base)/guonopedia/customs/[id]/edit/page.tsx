import { EditCustomFeature } from "@/features/customs";
import { PermissionGate } from "@/features/shared";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchSingleCustom } from "@/features/customs/api/customs";
import { CustomsApiError, getCustomsErrorMessage } from "@/features/customs/api/errors";
import { isUuid } from "@/features/customs/model/list-query";
import { CUSTOM_PERMISSIONS } from "@/features/customs/model/constants";
import CustomLoadError from "@/features/customs/components/CustomLoadError";
import { notFound } from "next/navigation";
import React from "react";

const EditCustomByIdPage = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const token = await getServerAccessToken();
  try {
    const initial = await fetchSingleCustom(token, id);
    return (
      <PermissionGate permission={CUSTOM_PERMISSIONS.edit}>
        <EditCustomFeature initial={initial} />
      </PermissionGate>
    );
  } catch (error) {
    if (error instanceof CustomsApiError && error.isNotFound) notFound();
    return (
      <CustomLoadError
        message={getCustomsErrorMessage(error, "Failed to fetch custom")}
      />
    );
  }
};

export default EditCustomByIdPage;

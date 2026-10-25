import { CustomDetailFeature } from "@/features/customs";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchSingleCustom } from "@/features/customs/api/customs";
import { CustomsApiError, getCustomsErrorMessage } from "@/features/customs/api/errors";
import { isUuid } from "@/features/customs/model/list-query";
import CustomLoadError from "@/features/customs/components/CustomLoadError";
import { notFound } from "next/navigation";
import React from "react";

const SingleCustomPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) => {
  const { id } = await params;
  const { tab } = await searchParams;
  if (!isUuid(id)) notFound();

  const token = await getServerAccessToken();
  try {
    const initial = await fetchSingleCustom(token, id);
    return (
      <CustomDetailFeature
        initial={initial}
        initialTab={tab === "sections" ? "sections" : "overview"}
      />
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

export default SingleCustomPage;

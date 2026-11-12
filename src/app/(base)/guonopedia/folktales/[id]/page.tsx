import { FolktaleDetailFeature } from "@/features/folktales";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchFolktaleDetail } from "@/features/folktales/api/folktales";
import { resolveFolktaleActorName } from "@/features/folktales/api/actors";
import {
  FolktalesApiError,
  getFolktalesErrorMessage,
} from "@/features/folktales/api/errors";
import { isUuid } from "@/features/folktales/model/list-query";
import FolktaleLoadError from "@/features/folktales/components/FolktaleLoadError";
import { notFound } from "next/navigation";
import React from "react";

const SingleFolktalePage = async ({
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
    const initial = await fetchFolktaleDetail(token, id);
    const [submittedByName, approvedByName, rejectedByName] = await Promise.all([
      resolveFolktaleActorName(initial.submittedById),
      resolveFolktaleActorName(initial.approvedById),
      resolveFolktaleActorName(initial.rejectedById),
    ]);

    return (
      <FolktaleDetailFeature
        initial={initial}
        initialTab={tab}
        submittedByName={submittedByName}
        approvedByName={approvedByName}
        rejectedByName={rejectedByName}
      />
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

export default SingleFolktalePage;

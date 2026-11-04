import React from "react";
import { CommunityListFeature } from "@/features/community";

const CommunityPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    activityPage?: string;
    search?: string;
    status?: string;
    reason?: string;
    contentType?: string;
  }>;
}) => {
  const query = await searchParams;
  return <CommunityListFeature searchParams={query} />;
};

export default CommunityPage;

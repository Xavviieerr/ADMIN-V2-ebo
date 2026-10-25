import { CustomsListFeature } from "@/features/customs";
import React from "react";

const GuonopediaCustomsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    category?: string;
    subCategory?: string;
    status?: string;
    createdBy?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
}) => {
  const query = await searchParams;
  return <CustomsListFeature searchParams={query} />;
};

export default GuonopediaCustomsPage;

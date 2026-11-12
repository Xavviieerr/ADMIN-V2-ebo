import { FolktalesListFeature } from "@/features/folktales";
import React from "react";

const GuonopediaFolktalesPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    type?: string;
    status?: string;
  }>;
}) => {
  const query = await searchParams;
  return <FolktalesListFeature searchParams={query} />;
};

export default GuonopediaFolktalesPage;

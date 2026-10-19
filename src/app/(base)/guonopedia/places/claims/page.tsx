import { ClaimsListFeature } from "@/features/places";
import React from "react";

const GuonopediaClaimsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) => {
  const query = await searchParams;
  return <ClaimsListFeature searchParams={query} />;
};

export default GuonopediaClaimsPage;

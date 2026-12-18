import React from "react";
import {
  normalizeSettingsCategory,
  SettingsFeature,
} from "@/features/settings";

const SettingsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) => {
  const query = await searchParams;
  return (
    <SettingsFeature
      category={normalizeSettingsCategory(query.category)}
    />
  );
};

export default SettingsPage;

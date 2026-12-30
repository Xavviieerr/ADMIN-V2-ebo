import { GoBackButton } from "@/features/shared";
import React from "react";
import AddNameForm from "./AddNameForm";
import { getServerAccessToken } from "@/features/auth/utils/serverTokenStorage";
import { fetchDialects } from "../api";



const AddNameFeature = async () => {
  const token = await getServerAccessToken();
  const dialects = await fetchDialects(token);

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton fallbackHref="/guonopedia/names" />

      <AddNameForm dialects={dialects} />
    </div>
  );
};

export default AddNameFeature;

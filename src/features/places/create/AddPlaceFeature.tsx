import React from "react";
import { GoBackButton, PlaceInfoStage } from "@/features/shared";
import AddPlaceProvider from "./context";
import BasicInfoStage from "./basic-info";
import LocationStage from "./location-stage";
import BusinessStage from "./business-stage";
import PreviewPlace from "./preview-place";
import StagesTable from "./stages-table";

const AddPlaceFeature = ({ stage }: { stage: PlaceInfoStage }) => {
  return (
    <AddPlaceProvider>
      <div className="min-h-screen w-full max-w-full min-w-0 overflow-x-clip p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton fallbackHref="/guonopedia/places" />

        <StagesTable stage={stage} />

        <BasicInfoStage stage={stage} />

        <LocationStage stage={stage} />

        <BusinessStage stage={stage} />

        <PreviewPlace stage={stage} />
      </div>
    </AddPlaceProvider>
  );
};

export default AddPlaceFeature;

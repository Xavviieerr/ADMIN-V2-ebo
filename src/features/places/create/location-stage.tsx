"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import LocationForm from "./location";
import { type FieldErrors } from "./field-error";
import { useAddPlaceDraft } from "./context";
import { PLACE_VALIDATION_EN, validateCoordinateRange, validateLocationCountry, validatePlaceRecord } from "../model/validation";
import { placeStageHref } from "../model/routes";

const LocationStage = ({ stage }: { stage: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic, location } = useAddPlaceDraft();
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleDone = () => {
    const countryError = validateLocationCountry(location);
    const probe = validatePlaceRecord({
      name: "ok",
      description: "0123456789ab",
      type: "city",
      latitude: location.lat,
      longitude: location.long,
    });
    const coordErrors: FieldErrors = {};
    if (countryError) coordErrors.country = countryError;
    if (probe.latitude) coordErrors.latitude = probe.latitude;
    if (probe.longitude) coordErrors.longitude = probe.longitude;
    const rangeErrors = validateCoordinateRange(location.lat, location.long);
    if (rangeErrors.latitude) coordErrors.latitude = rangeErrors.latitude;
    if (rangeErrors.longitude) coordErrors.longitude = rangeErrors.longitude;
    if (Object.keys(coordErrors).length > 0) {
      setErrors(coordErrors);
      const first = Object.values(coordErrors)[0] as string;
      toast.error(t(first, PLACE_VALIDATION_EN[first] ?? first));
      return;
    }
    setErrors({});
    router.push(
      basic.type === "business"
        ? placeStageHref("business")
        : placeStageHref(),
    );
  };

  return (
    <>
      {stage === "location" && (
        <div className="dark-box w-full">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-white font-medium text-lg">
              {t("places.stages.location", "Location")}
            </h2>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleDone}
                className="primary-btn font-medium"
              >
                {t("places.form.doneBtn", "Done")}
              </button>
            </div>
          </div>

          <div className="flex flex-col px-8 py-6 bg-gray-txt-100 rounded-md w-full mt-8 h-fit">
            <LocationForm errors={errors} />
          </div>
        </div>
      )}
    </>
  );
};

export default LocationStage;

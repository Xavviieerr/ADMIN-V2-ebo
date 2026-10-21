"use client";

import { ErrorWidget, PermissionGate, PlaceInfoStage } from "@/features/shared";
import React from "react";
import { CheckCheck, Loader2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import ClearDraftButton from "./clear-draft-button";
import PreviewPlaceDetails from "./preview/PreviewPlaceDetails";
import PreviewLocationDetails from "./preview/PreviewLocationDetails";
import PreviewBusinessDetails from "./preview/PreviewBusinessDetails";
import PreviewGallery from "./preview/PreviewGallery";
import { useCreatePlace } from "./preview/useCreatePlace";

// Preview renders the exact submission payload mapped from the draft, so
// what the admin sees here is byte-for-byte what POST /places receives.
// Draft-only fields no longer exist — every visible field is submitted.
// Submission state lives in `useCreatePlace`; this file only composes.
const PreviewPlace = ({ stage }: { stage: PlaceInfoStage }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { basic, location, profile, payload, loading, error, clearError, submit } =
    useCreatePlace();

  const gallery = [
    ...(payload.coverImage ? [payload.coverImage] : []),
    ...(payload.images ?? []),
  ];

  return (
    <>
      {stage === "preview" && (
        <div className="dark-box max-md:px-0 w-full">
          <div className="flex items-center justify-between gap-4 max-md:px-3 max-md:flex-col max-md:items-start">
            <h2 className="text-white font-medium text-lg">
              {t("places.form.previewTitle", "Preview Place")}
            </h2>

            <div className="flex items-center gap-4 max-md:w-full max-md:flex-col">
              <ClearDraftButton className="secondary-btn px-5" />
              <PermissionGate permission="create_place">
                <button
                  disabled={loading}
                  onClick={submit}
                  className="flex items-center gap-2 px-5 md:py-3 py-2 bg-base-green text-white cursor-pointer font-medium text-base rounded-md transition-colors disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      <CheckCheck size={18} />
                      <span>{t("places.form.submitPlace", "Submit Place")}</span>
                    </>
                  )}
                </button>
              </PermissionGate>
            </div>
          </div>

          <ErrorWidget message={error} action={clearError} />

          <div className="grid md:grid-cols-5 grid-cols-1 w-full gap-6 mt-8">
            <div className="flex flex-col md:col-span-3 max-md:order-1 gap-6 w-full">
              <PreviewPlaceDetails basic={basic} />
              <PreviewLocationDetails location={location} />
              {basic.type === "business" && <PreviewBusinessDetails profile={profile} />}
            </div>

            <PreviewGallery name={basic.name} gallery={gallery} />
          </div>
        </div>
      )}
    </>
  );
};

export default PreviewPlace;

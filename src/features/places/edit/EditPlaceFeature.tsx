"use client";

import { ErrorWidget, GoBackButton } from "@/features/shared";
import React from "react";
import { Loader } from "lucide-react";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { placeDetailHref } from "../model/routes";
import PlaceRecordCard from "./PlaceRecordCard";
import PlaceLocationCard from "./PlaceLocationCard";
import { useEditPlaceForm } from "./useEditPlaceForm";

// Edit workspace for supported place-record fields only.
// Business profiles are read-only here (owner-controlled); nested profile
// fields are never sent through PATCH as an editing mechanism.
const EditPlaceFeature = ({ placeId }: { placeId: string }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const controller = useEditPlaceForm(placeId);
  const { loading, saving, error, clearError, handleSave } = controller;
  const detailHref = withOrigin(placeDetailHref(placeId), origin);

  if (loading) {
    return (
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
        <GoBackButton fallbackHref={detailHref} />
        <div className="dark-box w-full py-16 flex justify-center">
          <Loader className="animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white pb-20">
      <GoBackButton fallbackHref={detailHref} />

      <div className="dark-box w-full">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-white font-medium text-lg">
            {t("places.actions.edit", "Edit")} Place
          </h2>
          <button
            onClick={handleSave}
            disabled={saving}
            className="primary-btn font-medium flex items-center gap-2 disabled:opacity-50"
          >
            {saving && <Loader className="animate-spin" size={16} />}
            {t("places.form.saveChanges", "Save Changes")}
          </button>
        </div>

        <ErrorWidget message={error} action={clearError} />

        <div className="grid md:grid-cols-2 grid-cols-1 w-full gap-6 mt-8">
          <PlaceRecordCard controller={controller} />
          <PlaceLocationCard controller={controller} />
        </div>
      </div>
    </div>
  );
};

export default EditPlaceFeature;

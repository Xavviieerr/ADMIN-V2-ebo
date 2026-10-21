"use client";

import React from "react";
import { BaseInput } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { EditPlaceController } from "./useEditPlaceForm";

/** Location card: city/state/country/address and coordinates. */
const PlaceLocationCard = ({ controller }: { controller: EditPlaceController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { form, patch } = controller;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-4 h-fit">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>{t("places.form.locationTitle", "Location Details")}</h2>
      </div>

      <BaseInput
        label={t("places.form.cityLabel", "City")}
        placeholder={t("places.form.cityPh", "Enter the city")}
        value={form.city}
        setValue={(v) => patch({ city: v as string })}
      />
      <BaseInput
        label={t("places.form.stateLabel", "State")}
        placeholder={t("places.form.statePh", "Enter the state")}
        value={form.state}
        setValue={(v) => patch({ state: v as string })}
      />
      <BaseInput
        label={t("places.form.countryLabel", "Country")}
        placeholder={t("places.form.countryPh", "Enter the country")}
        value={form.country}
        setValue={(v) => patch({ country: v as string })}
      />
      <BaseInput
        label={t("places.form.addressLabel", "Address")}
        placeholder={t("places.form.addressPh", "Enter the street address")}
        value={form.address}
        setValue={(v) => patch({ address: v as string })}
      />
      <div className="flex items-center gap-4 w-full">
        <BaseInput
          label={t("places.form.longLabel", "Longitude")}
          placeholder={t("places.form.longPh", "Enter longitude")}
          value={form.long}
          setValue={(v) => patch({ long: v as string })}
        />
        <BaseInput
          label={t("places.form.latLabel", "Latitude")}
          placeholder={t("places.form.latPh", "Enter latitude")}
          value={form.lat}
          setValue={(v) => patch({ lat: v as string })}
        />
      </div>
    </div>
  );
};

export default PlaceLocationCard;

"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddPlaceDraft } from "./context";
import FieldError, { type FieldErrors } from "./field-error";

// Location fields mirror the verified POST /places contract exactly:
// city, state, country, address, latitude, longitude. Nothing else is
// collected because the backend whitelist-DTO rejects unknown keys.
const LocationForm = ({ errors = {} }: { errors?: FieldErrors }) => {
  const { location: formData, setLocation: setFormData } = useAddPlaceDraft();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col w-full gap-4">
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="city">{t("places.form.cityLabel", "City")}</label>
        <input
          type="text"
          id="city"
          placeholder={t("places.form.cityPh", "Select city")}
          value={formData.city}
          onChange={(e) =>
            setFormData({ ...formData, city: e.target.value })
          }
          className="input"
        />
      </div>

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="state">{t("places.form.stateLabel", "State")}</label>
        <input
          type="text"
          id="state"
          placeholder={t("places.form.statePh", "Select state")}
          value={formData.state}
          onChange={(e) =>
            setFormData({ ...formData, state: e.target.value })
          }
          className="input"
        />
      </div>
      </div>

      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 w-full">
      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="country">{t("places.form.countryLabel", "Country")}</label>
        <input
          type="text"
          id="country"
          placeholder={t("places.form.countryPh", "Enter the country")}
          value={formData.country}
          onChange={(e) =>
            setFormData({ ...formData, country: e.target.value })
          }
          className="input"
          aria-invalid={Boolean(errors.country)}
        />
        <FieldError errors={errors} field="country" t={t} />
      </div>

      <div className="flex flex-col gap-2 w-full">
        <label htmlFor="address">{t("places.form.addressLabel", "Address")}</label>
        <input
          type="text"
          id="address"
          placeholder={t("places.form.addressPh", "Enter address")}
          value={formData.address}
          onChange={(e) =>
            setFormData({ ...formData, address: e.target.value })
          }
          className="input"
        />
      </div>
      </div>

      {/* Coordinates are optional, but when present must be numeric —
          the backend rejects non-numeric strings. */}
      <div className="flex items-center gap-4 w-full">
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="lat">{t("places.form.latLabel", "Latitude")}</label>
          <input
            type="text"
            id="lat"
            inputMode="decimal"
            placeholder={t("places.form.latPh", "Enter coordinates")}
            value={formData.lat}
            onChange={(e) =>
              setFormData({ ...formData, lat: e.target.value })
            }
            className="input"
            aria-invalid={Boolean(errors.latitude)}
          />
          <FieldError errors={errors} field="latitude" t={t} />
        </div>
        <div className="flex flex-col gap-2 w-full">
          <label htmlFor="long">{t("places.form.longLabel", "Longitude")}</label>
          <input
            type="text"
            id="long"
            inputMode="decimal"
            placeholder={t("places.form.longPh", "Enter coordinates")}
            value={formData.long}
            onChange={(e) =>
              setFormData({ ...formData, long: e.target.value })
            }
            className="input"
            aria-invalid={Boolean(errors.longitude)}
          />
          <FieldError errors={errors} field="longitude" t={t} />
        </div>
      </div>
    </div>
  );
};

export default LocationForm;

"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ProvinceOption } from "@/features/shared/utils/provinces";
import { buildRegionFieldState } from "../model/region-field";

type FolktaleRegionFieldProps = {
  value: string;
  onChange: (value: string) => void;
  regions: ProvinceOption[];
  regionsLoadError?: string | null;
};

export default function FolktaleRegionField({
  value,
  onChange,
  regions,
  regionsLoadError = null,
}: FolktaleRegionFieldProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { options: regionNames, legacyValue, useTextFallback } =
    buildRegionFieldState({
      value,
      regions,
      hasLoadError: Boolean(regionsLoadError),
    });
  const currentRegionLabel = t(
    "folktales.form.currentRegion",
    "{region} (current)",
  ).replace("{region}", legacyValue ?? "");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="folktale-region" className="text-sm font-medium">
        {t("folktales.form.region", "Region")}
      </label>
      {useTextFallback ? (
        <>
          <input
            id="folktale-region"
            type="text"
            className="input"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={t(
              "folktales.form.regionPlaceholder",
              "e.g. Agbarha-Otor, Ughelli South",
            )}
          />
          {regionsLoadError && (
            <p role="alert" className="text-xs text-yellow-400">
              {t(
                "folktales.form.regionLoadError",
                "Couldn't load regions. You can still enter a region.",
              )}
            </p>
          )}
        </>
      ) : (
        <select
          id="folktale-region"
          className="input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">
            {t("folktales.form.regionSelectPlaceholder", "Select a region")}
          </option>
          {legacyValue && (
            <option value={legacyValue}>{currentRegionLabel}</option>
          )}
          {regionNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

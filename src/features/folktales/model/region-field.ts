import {
  normalizeProvinceNames,
  type ProvinceOption,
} from "@/features/shared/utils/provinces";

export type RegionFieldState = {
  options: string[];
  legacyValue: string | null;
  useTextFallback: boolean;
};

/**
 * View-model for the folktale region field. Falls back to free text whenever
 * the province request failed or returned nothing, and keeps an existing
 * legacy value selectable even when it is not part of the current presets.
 */
export function buildRegionFieldState({
  value,
  regions,
  hasLoadError,
}: {
  value: string;
  regions: ProvinceOption[];
  hasLoadError: boolean;
}): RegionFieldState {
  const options = normalizeProvinceNames(regions);
  const useTextFallback = hasLoadError || options.length === 0;
  const legacyValue = value && !options.includes(value) ? value : null;

  return { options, legacyValue, useTextFallback };
}

import {
  validateBusinessProfile,
  validateCoordinateRange,
  validateLocationCountry,
  validatePlaceRecord,
} from "../model/validation";
import type {
  PlaceBasicDraft,
  PlaceLocationDraft,
  PlaceProfileDraft,
} from "../model/draft";

export type StageState = "notStarted" | "inProgress" | "complete";

export function basicStageState(basic: PlaceBasicDraft): StageState {
  const required = [basic.name.trim(), basic.type.trim(), basic.summary.trim()];
  const filledCount = required.filter(Boolean).length;
  const hasExtras =
    basic.tags.length > 0 || basic.coverImage.trim() !== "" || basic.images.length > 0;
  const errors = validatePlaceRecord({
    name: basic.name,
    description: basic.summary,
    type: basic.type,
  });
  if (Object.keys(errors).length === 0 && filledCount === 3) return "complete";
  if (filledCount > 0 || hasExtras) return "inProgress";
  return "notStarted";
}

export function locationStageState(location: PlaceLocationDraft): StageState {
  const values = [
    location.city.trim(),
    location.state.trim(),
    location.country.trim(),
    location.address.trim(),
    location.lat.trim(),
    location.long.trim(),
  ];
  const filledCount = values.filter(Boolean).length;
  // Probe coordinate validity with otherwise-valid dummies so only
  // latitude/longitude errors surface here.
  const probe = validatePlaceRecord({
    name: "ok",
    description: "0123456789ab",
    type: "city",
    latitude: location.lat,
    longitude: location.long,
  });
  const coordsOk = !probe.latitude && !probe.longitude;
  // Backend rule: a present location without country 400s.
  const countryOk = !validateLocationCountry(location);
  const rangeErrors = validateCoordinateRange(location.lat, location.long);
  const rangeOk = !rangeErrors.latitude && !rangeErrors.longitude;
  if (filledCount > 0 && coordsOk && countryOk && rangeOk) return "complete";
  if (filledCount > 0) return "inProgress";
  return "notStarted";
}

export function businessStageState(
  profile: PlaceProfileDraft | null,
  type: string,
): StageState {
  if (type !== "business") return "complete";
  if (!profile) return "notStarted";
  const errors = validateBusinessProfile(profile);
  if (Object.keys(errors).length > 0) return "inProgress";
  const touched =
    profile.category.trim() !== "" ||
    (profile.phoneNumber ?? "").trim() !== "" ||
    (profile.email ?? "").trim() !== "" ||
    (profile.website ?? "").trim() !== "" ||
    (profile.logo ?? "").trim() !== "" ||
    Object.keys(profile.openingHours ?? {}).length > 0;
  return touched ? "complete" : "inProgress";
}

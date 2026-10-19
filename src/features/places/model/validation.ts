// Client-side validation for the Places create/edit flows.
// Returns i18n KEYS (callers translate at toast time via t(key, fallback)).
// Rules mirror the VERIFIED backend contracts. The backend validates
// strictly (whitelist DTO: unknown keys 400), so the client mirrors it.

import { WEEK_DAYS } from "./filter-options";

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

// English fallbacks for validation keys (used as `t(key, fallback)` so a
// missing/slow locale never surfaces a raw key).
export const PLACE_VALIDATION_EN: Record<string, string> = {
  "places.validation.nameRequired": "Name is required",
  "places.validation.nameMin": "Minimum length not met",
  "places.validation.descriptionRequired": "Description is required",
  "places.validation.descriptionMin": "Minimum length not met",
  "places.validation.typeRequired": "This field is required",
  "places.validation.categoryRequired": "Business category is required when a profile is provided",
  "places.validation.emailInvalid": "Enter a valid email",
  "places.validation.websiteInvalid": "Enter a valid URL",
  "places.validation.latInvalid": "Enter valid coordinates",
  "places.validation.longInvalid": "Enter valid coordinates",
  "places.validation.latRange": "Latitude must be between -90 and 90",
  "places.validation.longRange": "Longitude must be between -180 and 180",
  "places.validation.timeInvalid": "Invalid opening hours",
  "places.validation.dayInvalid": "Opening hours contains an invalid day",
  "places.validation.hoursIncomplete": "Each open day needs both opening and closing times",
  "places.validation.reasonRequired": "Reason is required",
  "places.validation.countryRequired": "Country is required",
  "places.validation.genericRequired": "Complete all required fields",
  "places.validation.imageInvalid": "Invalid Image Format",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Backend rejects empty strings for email/website but accepts nulls/omission,
// so the client must omit rather than send "".
const URL_RE = /^https?:\/\/.+\..+/i;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export type PlaceRecordInput = {
  name?: string;
  description?: string;
  type?: string;
  latitude?: string;
  longitude?: string;
};

export function validatePlaceRecord(data: PlaceRecordInput): ValidationErrors<Record<string, string>> {
  const errors: ValidationErrors<Record<string, string>> = {};
  if (!data.name?.trim()) errors.name = "places.validation.nameRequired";
  else if (data.name.trim().length < 2) errors.name = "places.validation.nameMin";
  if (!data.description?.trim()) errors.description = "places.validation.descriptionRequired";
  else if (data.description.trim().length < 10)
    errors.description = "places.validation.descriptionMin";
  if (!data.type?.trim()) errors.type = "places.validation.typeRequired";
  if (data.latitude !== undefined && data.latitude.trim() !== "" && Number.isNaN(Number(data.latitude)))
    errors.latitude = "places.validation.latInvalid";
  if (data.longitude !== undefined && data.longitude.trim() !== "" && Number.isNaN(Number(data.longitude)))
    errors.longitude = "places.validation.longInvalid";
  return errors;
}

export type BusinessProfileInput = {
  phoneNumber?: string | null;
  email?: string | null;
  website?: string | null;
  category?: string;
  logo?: string | null;
  openingHours?: Record<string, { open?: string; close?: string; closed?: boolean }> | null;
};

export function validateBusinessProfile(
  data: BusinessProfileInput | null | undefined,
): ValidationErrors<Record<string, string>> {
  // Profile is optional; when absent there is nothing to validate.
  if (!data) return {};
  const errors: ValidationErrors<Record<string, string>> = {};
  if (!data.category?.trim()) errors.category = "places.validation.categoryRequired";
  // Backend rejects "" for email/website: only validate non-empty values and
  // let the payload builder omit empties.
  if (data.email !== undefined && data.email !== null && data.email.trim() !== "" && !EMAIL_RE.test(data.email.trim()))
    errors.email = "places.validation.emailInvalid";
  if (data.website !== undefined && data.website !== null && data.website.trim() !== "" && !URL_RE.test(data.website.trim()))
    errors.website = "places.validation.websiteInvalid";
  if (data.openingHours) {
    for (const [day, hours] of Object.entries(data.openingHours)) {
      if (!(WEEK_DAYS as readonly string[]).includes(day)) {
        errors.openingHours = "places.validation.dayInvalid";
        break;
      }
      if (!hours || typeof hours !== "object") {
        errors.openingHours = "places.validation.hoursIncomplete";
        break;
      }
      if (hours.closed) continue;
      const { open, close } = hours;
      if (!open || !close) {
        errors.openingHours = "places.validation.hoursIncomplete";
        break;
      }
      if (!TIME_RE.test(open) || !TIME_RE.test(close)) {
        errors.openingHours = "places.validation.timeInvalid";
        break;
      }
    }
  }
  return errors;
}

export function validateReason(reason: string | undefined): string | null {
  if (!reason?.trim()) return "places.validation.reasonRequired";
  return null;
}

/**
 * Backend rule (verified live): when `location` is present, `country` is
 * required — anything else (city/lat/long alone) 400s with
 * "country must be a string". Location itself stays optional.
 */
export function validateLocationCountry(location: {
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  lat?: string;
  long?: string;
}): string | null {
  const others = [location.city, location.state, location.address, location.lat, location.long].some(
    (v) => (v ?? "").trim() !== "",
  );
  if (others && (location.country ?? "").trim() === "") return "places.validation.countryRequired";
  return null;
}

/**
 * Geographic range guard. The backend 500s on out-of-range coordinates
 * instead of 400ing, so the client must refuse them first. Empty values
 * are allowed (location fields are optional); non-numeric strings are
 * handled by validatePlaceRecord.
 */
export function validateCoordinateRange(
  lat: string | undefined | null,
  long: string | undefined | null,
): { latitude?: string; longitude?: string } {
  const errors: { latitude?: string; longitude?: string } = {};
  const latTrim = (lat ?? "").trim();
  const longTrim = (long ?? "").trim();
  if (latTrim !== "") {
    const num = Number(latTrim);
    if (!Number.isNaN(num) && (num < -90 || num > 90))
      errors.latitude = "places.validation.latRange";
  }
  if (longTrim !== "") {
    const num = Number(longTrim);
    if (!Number.isNaN(num) && (num < -180 || num > 180))
      errors.longitude = "places.validation.longRange";
  }
  return errors;
}

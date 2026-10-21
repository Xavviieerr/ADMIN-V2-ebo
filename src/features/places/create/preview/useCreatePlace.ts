"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddPlaceDraft } from "../context";
import { buildPlaceCreatePayload } from "../../model/payload";
import {
  PLACE_VALIDATION_EN,
  validateBusinessProfile,
  validateCoordinateRange,
  validateLocationCountry,
  validatePlaceRecord,
} from "../../model/validation";
import { createPlace } from "../../api/places";
import { getPlaceErrorMessage } from "../../api/errors";
import { placeDetailHref } from "../../model/routes";

/**
 * Submission controller for the create-place preview.
 *
 * Validates the same fields as each wizard stage (country → coordinates →
 * record → business profile) and posts the exact mapped payload. The draft is
 * only cleared after a successful create.
 */
export function useCreatePlace() {
  const { basic, location, profile, resetDraft } = useAddPlaceDraft();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const payload = buildPlaceCreatePayload(basic, location, profile);

  const fail = (key: string) => {
    const msg = t(key, PLACE_VALIDATION_EN[key] ?? key);
    setError(msg);
    toast.error(msg);
  };

  const submit = async () => {
    setError("");
    const countryError = validateLocationCountry(location);
    if (countryError) return fail(countryError);
    const rangeErrors = validateCoordinateRange(location.lat, location.long);
    const rangeFirst = rangeErrors.latitude ?? rangeErrors.longitude;
    if (rangeFirst) return fail(rangeFirst);
    const recordErrors = validatePlaceRecord({
      name: basic.name,
      description: basic.summary,
      type: basic.type,
      latitude: location.lat,
      longitude: location.long,
    });
    if (Object.keys(recordErrors).length > 0) {
      return fail(
        recordErrors[Object.keys(recordErrors)[0] as keyof typeof recordErrors] ??
          "places.validation.genericRequired",
      );
    }
    if (basic.type === "business" && profile) {
      const profileErrors = validateBusinessProfile(profile);
      if (Object.keys(profileErrors).length > 0) {
        return fail(
          profileErrors[Object.keys(profileErrors)[0] as keyof typeof profileErrors] ??
            "places.validation.genericRequired",
        );
      }
    }

    setLoading(true);
    try {
      const created = await createPlace(payload, tokenStorage.getAccessToken());
      resetDraft();
      toast.success(t("places.form.addedSuccess", "Place Created Successfully"));
      router.replace(placeDetailHref(created.id));
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.form.addFailed", "Failed to Create Place"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return {
    basic,
    location,
    profile,
    payload,
    loading,
    error,
    clearError: () => setError(""),
    submit,
  };
}

export type CreatePlaceController = ReturnType<typeof useCreatePlace>;

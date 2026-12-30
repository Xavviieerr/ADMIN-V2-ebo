"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { fetchSinglePlace, updatePlace } from "../api/places";
import { getPlaceErrorMessage } from "../api/errors";
import { PLACE_VALIDATION_EN, validatePlaceRecord } from "../model/validation";
import {
  buildPlaceUpdatePayload,
  createPlaceEditDraft,
  type PlaceEditDraft,
} from "../model/payload";
import { placeDetailHref } from "../model/routes";

/**
 * Load/save controller for the place editor.
 *
 * Only supported record fields are PATCHed; business profiles stay
 * owner-controlled and are never sent from here.
 */
export function useEditPlaceForm(placeId: string) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<PlaceEditDraft>({
    name: "",
    description: "",
    type: "",
    city: "",
    state: "",
    country: "",
    address: "",
    lat: "",
    long: "",
    tags: [],
    coverImage: "",
    images: [],
  });

  useEffect(() => {
    let cancelled = false;
    fetchSinglePlace(tokenStorage.getAccessToken(), placeId)
      .then((data) => {
        if (cancelled) return;
        setForm(createPlaceEditDraft(data));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          getPlaceErrorMessage(
            err,
            t("places.detail.loadFailed", "Failed to load place"),
          ),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [placeId, t]);

  const patch = (values: Partial<PlaceEditDraft>) =>
    setForm((current) => ({ ...current, ...values }));

  const handleSave = async () => {
    setError("");
    const errors = validatePlaceRecord({
      name: form.name,
      description: form.description,
      type: form.type,
      latitude: form.lat,
      longitude: form.long,
    });
    if (Object.keys(errors).length > 0) {
      const key =
        errors[Object.keys(errors)[0] as keyof typeof errors] ??
        "places.validation.genericRequired";
      const msg = t(key, PLACE_VALIDATION_EN[key] ?? key);
      setError(msg);
      toast.error(msg);
      return;
    }

    setSaving(true);
    try {
      await updatePlace(
        placeId,
        buildPlaceUpdatePayload(form),
        tokenStorage.getAccessToken(),
      );
      toast.success(t("places.form.updatedSuccess", "Place updated successfully"));
      router.replace(withOrigin(placeDetailHref(placeId), origin));
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.form.updateFailed", "Failed to update place"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return {
    form,
    patch,
    loading,
    saving,
    error,
    clearError: () => setError(""),
    handleSave,
  };
}

export type EditPlaceController = ReturnType<typeof useEditPlaceForm>;

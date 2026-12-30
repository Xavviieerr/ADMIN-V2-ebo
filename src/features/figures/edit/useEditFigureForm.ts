"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { updateFigure } from "../api/figures";
import { getFigureErrorMessage } from "../api/errors";
import {
  buildFigureUpdatePayload,
  type FigureUpdateDraft,
} from "../model/payload";
import { FIGURE_VALIDATION_EN, validateFigureBasic } from "../model/validation";
import { figureDetailHref } from "../model/routes";
import type { FigureDetail } from "../model/types";

/** Form state + dirty check + PATCH orchestration for the edit screen. */
export function useEditFigureForm(initial: FigureDetail) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();

  const [form, setForm] = useState<FigureUpdateDraft>(() => ({
    fullName: initial.fullName ?? "",
    shortBio: initial.shortBio ?? "",
    introBio: initial.introBio ?? "",
    occupation: initial.occupation ?? "",
    gender: initial.gender ?? "male",
    dateOfBirth: initial.dateOfBirth ?? "",
    dateOfDeath: initial.dateOfDeath ?? "",
    nationality: initial.nationality ?? "",
    ethnicity: initial.ethnicity ?? "",
    placeOfBirth: initial.placeOfBirth ?? "",
    profilePhoto: initial.profilePhoto ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const patch = (values: Partial<FigureUpdateDraft>) =>
    setForm((current) => ({ ...current, ...values }));

  const dirty = useMemo(
    () =>
      form.fullName !== (initial.fullName ?? "") ||
      form.shortBio !== (initial.shortBio ?? "") ||
      form.introBio !== (initial.introBio ?? "") ||
      form.occupation !== (initial.occupation ?? "") ||
      form.gender !== (initial.gender ?? "male") ||
      (form.dateOfBirth || "") !== (initial.dateOfBirth ?? "") ||
      (form.dateOfDeath || "") !== (initial.dateOfDeath ?? "") ||
      form.nationality !== (initial.nationality ?? "") ||
      form.ethnicity !== (initial.ethnicity ?? "") ||
      form.placeOfBirth !== (initial.placeOfBirth ?? "") ||
      form.profilePhoto !== (initial.profilePhoto ?? ""),
    [form, initial],
  );

  const clearError = () => setError("");

  const save = async () => {
    setError("");

    const errors = validateFigureBasic({
      fullName: form.fullName,
      shortBio: form.shortBio,
      introBio: form.introBio,
      occupation: form.occupation,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      dateOfDeath: form.dateOfDeath,
    });
    const firstError = Object.values(errors)[0];
    if (firstError) {
      const msg = t(firstError, FIGURE_VALIDATION_EN[firstError] ?? firstError);
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!dirty) {
      toast.success(t("figures.form.updatedSuccess", "Figure updated successfully"));
      router.replace(withOrigin(figureDetailHref(initial.id), origin));
      return;
    }

    setSaving(true);
    try {
      await updateFigure(
        initial.id,
        buildFigureUpdatePayload(form),
        tokenStorage.getAccessToken(),
      );
      toast.success(t("figures.form.updatedSuccess", "Figure updated successfully"));
      router.replace(withOrigin(figureDetailHref(initial.id), origin));
      router.refresh();
    } catch (err) {
      const msg = getFigureErrorMessage(
        err,
        t("figures.form.updateFailed", "Failed to update figure"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return { form, patch, dirty, saving, error, clearError, save };
}

export type EditFigureFormController = ReturnType<typeof useEditFigureForm>;

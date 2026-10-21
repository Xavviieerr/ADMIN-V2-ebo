"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useAddFigureDraft } from "../context";
import { createFigure } from "../../api/figures";
import { getFigureErrorMessage } from "../../api/errors";
import { buildFigureCreatePayload } from "../../model/payload";
import { FIGURE_VALIDATION_EN, validateFigureBasic } from "../../model/validation";
import { figureDetailHref } from "../../model/routes";

/**
 * Submission orchestration for the preview stage: payload mapping, validation,
 * API call, toast/error state and navigation. The component stays render-only.
 */
export function useCreateFigure() {
  const { basic, sections, family, timeline, links, resetDraft } = useAddFigureDraft();
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const payload = useMemo(
    () =>
      buildFigureCreatePayload({
        ...basic,
        biography: { sections },
        family: { members: family },
        timeline: { events: timeline },
        externalLinks: { links },
      }),
    [basic, sections, family, timeline, links],
  );

  const clearError = () => setError("");

  const fail = (key: string) => {
    const msg = t(key, FIGURE_VALIDATION_EN[key] ?? key);
    setError(msg);
    toast.error(msg);
  };

  const submit = async () => {
    setError("");

    const basicErrors = validateFigureBasic(basic as never);
    if (Object.keys(basicErrors).length > 0) {
      fail(Object.values(basicErrors)[0] as string);
      return;
    }

    setLoading(true);
    try {
      const created = await createFigure(payload, tokenStorage.getAccessToken());
      resetDraft();
      toast.success(t("figures.form.addedSuccess", "Figure created successfully!"));
      router.replace(figureDetailHref(created.id));
    } catch (err) {
      const msg = getFigureErrorMessage(
        err,
        t("figures.form.addFailed", "Failed to create figure"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return { payload, loading, error, clearError, submit };
}

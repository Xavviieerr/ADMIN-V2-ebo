"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import type { PlaceReview } from "../../model/types";
import { deleteReview, fetchReviews } from "../../api/places";
import { getPlaceErrorMessage } from "../../api/errors";

/**
 * Review loading + deletion for one place.
 *
 * Display-only except deletion, which is gated in the UI. Deletion re-fetches
 * and verifies the review is actually gone before reporting success.
 */
export function usePlaceReviews(placeId: string, hasProfile: boolean) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [reviews, setReviews] = useState<PlaceReview[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<PlaceReview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const page = await fetchReviews(placeId, { limit: 20 }, tokenStorage.getAccessToken());
      setReviews(page.items ?? []);
    } catch (err) {
      const msg = getPlaceErrorMessage(err, "Failed to load reviews");
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasProfile) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placeId, hasProfile]);

  const handleDelete = async () => {
    if (!confirmDelete || busy) return;
    setError("");
    setBusy(true);
    try {
      await deleteReview(placeId, confirmDelete.id, tokenStorage.getAccessToken());
      // Re-fetch and verify the review is actually gone.
      const page = await fetchReviews(placeId, { limit: 20 }, tokenStorage.getAccessToken());
      const remaining = page.items ?? [];
      if (remaining.some((r) => r.id === confirmDelete.id)) {
        setError(t("places.actions.reviewDeleteFailed", "Failed to delete review"));
        return;
      }
      setReviews(remaining);
      router.refresh();
      toast.success(t("places.actions.reviewDeleted", "Review deleted successfully"));
      setConfirmDelete(null);
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.actions.reviewDeleteFailed", "Failed to delete review"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return {
    reviews,
    loading,
    confirmDelete,
    setConfirmDelete,
    busy,
    error,
    clearError: () => setError(""),
    handleDelete,
  };
}

export type PlaceReviewsController = ReturnType<typeof usePlaceReviews>;

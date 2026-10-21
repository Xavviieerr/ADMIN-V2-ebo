"use client";

import React from "react";
import { ErrorWidget } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import ReviewList from "./reviews/ReviewList";
import DeleteReviewDialog from "./reviews/DeleteReviewDialog";
import { usePlaceReviews } from "./reviews/usePlaceReviews";

// Reviews for a business-profiled place. Display-only except deletion,
// which is gated (verified: full-grant admins can delete; owner responses
// are owner-only and never exposed as admin actions here).
const ReviewsSection = ({
  placeId,
  hasProfile,
}: {
  placeId: string;
  hasProfile: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const controller = usePlaceReviews(placeId, hasProfile);

  if (!hasProfile) return null;

  return (
    <div className="flex flex-col md:px-8 px-4 py-6 gap-4 bg-gray-txt-100 rounded-md w-full">
      <div className="flex items-center gap-3 text-base font-medium">
        <div className="h-3 w-3 rounded-full bg-yellow-600" />
        <h2>{t("places.detail.reviewsTitle", "Reviews")}</h2>
      </div>

      <ErrorWidget message={controller.error} action={controller.clearError} />

      <ReviewList controller={controller} />

      <DeleteReviewDialog controller={controller} />
    </div>
  );
};

export default ReviewsSection;

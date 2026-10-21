"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { PlaceReviewsController } from "./usePlaceReviews";

/** Review cards with a gated delete action. */
const ReviewList = ({ controller }: { controller: PlaceReviewsController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { reviews, loading, setConfirmDelete } = controller;

  if (loading || reviews === null) {
    return <p className="text-sm text-gray-400">Loading…</p>;
  }

  if (reviews.length === 0) {
    return (
      <p className="text-sm text-gray-400">
        {t("places.detail.noReviews", "No reviews yet")}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {reviews.map((review) => (
        <li
          key={review.id}
          className="flex flex-col gap-2 border border-white/10 rounded-lg px-4 py-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">★ {review.rating}/5</span>
              <span className="text-xs text-gray-400">
                {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
              </span>
            </div>
            <PermissionGate permission="delete_place">
              <button
                type="button"
                onClick={() => setConfirmDelete(review)}
                aria-label={t("places.actions.reviewDeleteTitle", "Delete Review")}
                className="text-base-red cursor-pointer shrink-0"
              >
                <Trash2 size={18} strokeWidth={1.5} />
              </button>
            </PermissionGate>
          </div>
          <p className="text-sm">{review.comment}</p>
          {review.ownerResponse && (
            <div className="bg-secondary-bg rounded-md px-3 py-2">
              <p className="text-xs text-gray-400">
                {t("places.detail.ownerResponseLabel", "Owner response")}
              </p>
              <p className="text-sm italic">{review.ownerResponse}</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
};

export default ReviewList;

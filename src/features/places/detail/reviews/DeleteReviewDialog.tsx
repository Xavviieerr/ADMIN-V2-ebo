"use client";

import React from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { PlaceReviewsController } from "./usePlaceReviews";

/** Confirmation modal for deleting a review. */
const DeleteReviewDialog = ({ controller }: { controller: PlaceReviewsController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { confirmDelete, setConfirmDelete, busy, handleDelete } = controller;

  if (!confirmDelete) return null;

  return (
    <ModalLayout size="xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("places.actions.reviewDeleteTitle", "Delete Review")}
        </h1>
        <p className="font-medium text-center max-md:text-sm">
          {t(
            "places.actions.reviewDeleteBody",
            "Are you sure you want to delete this review? You can't undo this action.",
          )}
        </p>
        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button onClick={() => setConfirmDelete(null)} className="secondary-btn w-full">
            {t("common.cancel", "Cancel")}
          </button>
          <button
            onClick={handleDelete}
            disabled={busy}
            className="primary-btn bg-base-red hover:bg-red-700 text-white w-full flex justify-center disabled:opacity-50"
          >
            {t("common.delete", "Delete")}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default DeleteReviewDialog;

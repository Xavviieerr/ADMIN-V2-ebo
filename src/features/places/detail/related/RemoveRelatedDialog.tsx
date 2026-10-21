"use client";

import React from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { RelatedController } from "./useRelatedPlaces";

/** Confirmation modal for removing a related-place link. */
const RemoveRelatedDialog = ({ controller }: { controller: RelatedController }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { confirmRemove, setConfirmRemove, busy, handleRemove } = controller;

  if (!confirmRemove) return null;

  return (
    <ModalLayout size="xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("places.actions.removeRelatedTitle", "Remove Related Place")}
        </h1>
        <p className="font-medium text-center max-md:text-sm">
          {t(
            "places.actions.removeRelatedBody",
            "Remove this relationship? It will be removed from both places.",
          )}
        </p>
        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button onClick={() => setConfirmRemove(null)} className="secondary-btn w-full">
            {t("common.cancel", "Cancel")}
          </button>
          <button
            onClick={handleRemove}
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

export default RemoveRelatedDialog;

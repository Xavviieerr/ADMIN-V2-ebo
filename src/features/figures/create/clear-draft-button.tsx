"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import ModalLayout from "@/features/shared/modal-layout";
import { useAddFigureDraft } from "./context";
import { FIGURES_ADD_PATH } from "../model/routes";

const ClearDraftButton = ({ className = "secondary-btn px-10" }: { className?: string }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const router = useRouter();
  const { resetDraft } = useAddFigureDraft();
  const [confirming, setConfirming] = useState(false);

  const handleClear = () => {
    resetDraft();
    setConfirming(false);
    toast.success(t("figures.form.clearBtn", "Clear"));
    router.replace(FIGURES_ADD_PATH);
  };

  return (
    <>
      <button type="button" onClick={() => setConfirming(true)} className={className}>
        {t("figures.form.clearBtn", "Clear")}
      </button>

      {confirming && (
        <ModalLayout size="2xl">
          <div className="flex flex-col items-center w-full gap-6">
            <h1 className="font-medium md:text-2xl text-xl">
              {t("figures.form.clearTitle", "Clear draft")}
            </h1>
            <p className="font-medium text-center max-md:text-sm">
              {t(
                "figures.form.clearBody",
                "Are you sure you want to clear everything you entered? This cannot be undone.",
              )}
            </p>
            <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="secondary-btn w-full"
              >
                {t("common.cancel", "Cancel")}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="primary-btn bg-base-red text-white w-full"
              >
                {t("figures.form.clearBtn", "Clear")}
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </>
  );
};

export default ClearDraftButton;

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ModalLayout from "@/features/shared/modal-layout";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { FOLKTALES_ADD_PATH } from "../model/constants";
import { useAddFolktaleDraft } from "./context";

export default function ClearDraftButton({
  className = "secondary-btn px-10",
}: {
  className?: string;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const router = useRouter();
  const { resetDraft } = useAddFolktaleDraft();
  const [confirming, setConfirming] = useState(false);

  const handleClear = () => {
    resetDraft();
    setConfirming(false);
    toast.success(t("folktales.stages.cleared", "Draft cleared"));
    router.replace(FOLKTALES_ADD_PATH);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={className}
      >
        {t("folktales.stages.clear", "Clear draft")}
      </button>

      {confirming && (
        <ModalLayout size="2xl">
          <div className="flex flex-col items-center w-full gap-6">
            <h1 className="font-medium md:text-2xl text-xl">
              {t("folktales.stages.clearTitle", "Clear this draft?")}
            </h1>
            <p className="font-medium text-center max-md:text-sm">
              {t(
                "folktales.stages.clearBody",
                "Everything you have typed in this wizard will be removed, including illustrations, characters and glossary terms. This cannot be undone.",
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
                {t("folktales.stages.clear", "Clear draft")}
              </button>
            </div>
          </div>
        </ModalLayout>
      )}
    </>
  );
}

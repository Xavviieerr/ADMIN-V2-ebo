"use client";

import ModalLayout from "@/features/shared/modal-layout";
import { CheckCheck, Loader } from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import { approveCustom } from "../api/customs";
import { getCustomsErrorMessage } from "../api/errors";
import type { CustomModerationResult } from "../model/types";

const CustomApproveDialog = ({
  show,
  setShow,
  customId,
  onApproved,
}: {
  show: boolean;
  setShow: (value: boolean) => void;
  customId: string;
  onApproved: (result: CustomModerationResult) => void;
}) => {
  const [loading, setLoading] = useState(false);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const handleApprove = async () => {
    setLoading(true);
    try {
      const result = await approveCustom(customId, tokenStorage.getAccessToken());
      onApproved(result);
      toast.success(t("customs.actions.approvedSuccess", "Custom approved successfully"));
      setShow(false);
    } catch (error) {
      toast.error(
        getCustomsErrorMessage(
          error,
          t("customs.actions.approveFailed", "Failed to approve custom"),
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;
  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("customs.actions.approveTitle", "Approve This Custom")}
        </h1>

        <CheckCheck size={72} className="text-gray-txt-50 max-md:hidden" />
        <CheckCheck size={52} className="text-gray-txt-50 md:hidden" />

        <p className="font-medium text-center max-md:text-sm">
          {t(
            "customs.actions.approveBody",
            "Are you sure you want to approve this custom? Kindly confirm before proceeding.",
          )}
        </p>

        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button onClick={() => setShow(false)} className="secondary-btn w-full">
            {t("common.cancel", "Cancel")}
          </button>
          <button
            onClick={handleApprove}
            className="primary-btn bg-base-green text-white w-full flex justify-center"
            disabled={loading}
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t("customs.actions.approve", "Approve")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default CustomApproveDialog;

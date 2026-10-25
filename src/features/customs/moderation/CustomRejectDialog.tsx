"use client";

import ModalLayout from "@/features/shared/modal-layout";
import { BaseTextArea } from "@/features/shared";
import { Loader, X } from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import { rejectCustom } from "../api/customs";
import { getCustomsErrorMessage } from "../api/errors";
import type { CustomModerationResult } from "../model/types";
import { CUSTOM_VALIDATION_EN, validateReason } from "../model/validation";

const CustomRejectDialog = ({
  show,
  setShow,
  customId,
  onRejected,
}: {
  show: boolean;
  setShow: (value: boolean) => void;
  customId: string;
  onRejected: (result: CustomModerationResult) => void;
}) => {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const close = () => {
    setShow(false);
    setReason("");
  };

  const handleReject = async () => {
    const key = validateReason(reason);
    if (key) {
      toast.error(t(key, CUSTOM_VALIDATION_EN[key] ?? "A reason is required"));
      return;
    }
    setLoading(true);
    try {
      const result = await rejectCustom(
        customId,
        reason.trim(),
        tokenStorage.getAccessToken(),
      );
      onRejected(result);
      toast.success(t("customs.actions.rejectedSuccess", "Custom rejected successfully"));
      close();
    } catch (error) {
      toast.error(
        getCustomsErrorMessage(
          error,
          t("customs.actions.rejectFailed", "Failed to reject custom"),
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
          {t("customs.actions.rejectTitle", "Reject This Custom")}
        </h1>

        <X size={72} className="text-gray-txt-50 max-md:hidden" />
        <X size={52} className="text-gray-txt-50 md:hidden" />

        <p className="font-medium text-center max-md:text-sm">
          {t(
            "customs.actions.rejectBody",
            "Are you sure you want to reject this custom? You can't undo this action.",
          )}
        </p>

        <div className="w-full">
          <BaseTextArea
            label={t("customs.actions.reasonLabel", "Reason")}
            placeholder={t(
              "customs.actions.reasonPlaceholder",
              "Enter reason for rejecting",
            )}
            value={reason}
            setValue={setReason}
          />
        </div>

        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button onClick={close} className="secondary-btn w-full">
            {t("common.cancel", "Cancel")}
          </button>
          <button
            onClick={handleReject}
            className="primary-btn bg-base-red text-white w-full flex justify-center"
            disabled={loading}
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t("customs.actions.reject", "Reject")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default CustomRejectDialog;

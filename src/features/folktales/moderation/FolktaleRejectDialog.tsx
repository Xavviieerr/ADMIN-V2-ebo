"use client";

import ModalLayout from "@/features/shared/modal-layout";
import { BaseTextArea } from "@/features/shared";
import { Loader, X } from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import { rejectFolktale } from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";
import { FOLKTALE_VALIDATION_EN, validateReason } from "../model/validation";

const FolktaleRejectDialog = ({
  show,
  setShow,
  folktaleId,
  onDone,
}: {
  show: boolean;
  setShow: (value: boolean) => void;
  folktaleId: string;
  onDone: () => Promise<void> | void;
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
      toast.error(t(key, FOLKTALE_VALIDATION_EN[key] ?? "A reason is required"));
      return;
    }
    setLoading(true);
    try {
      await rejectFolktale(
        folktaleId,
        reason.trim(),
        tokenStorage.getAccessToken(),
      );
      toast.success(
        t("folktales.actions.rejectSuccess", "Folktale rejected with feedback"),
      );
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.actions.rejectFailed", "Failed to reject folktale"),
        ),
      );
      return;
    } finally {
      setLoading(false);
    }

    close();
    // A refresh failure is already surfaced by the detail page; it must not
    // make a successful rejection look like it failed.
    await Promise.resolve(onDone()).catch(() => undefined);
  };

  if (!show) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("folktales.actions.rejectTitle", "Reject this folktale?")}
        </h1>

        <X size={72} className="text-gray-txt-50 max-md:hidden" />
        <X size={52} className="text-gray-txt-50 md:hidden" />

        <p className="font-medium text-center max-md:text-sm">
          {t(
            "folktales.actions.rejectBody",
            "The contributor will see your reason and can revise the folktale before submitting again. Be specific about what needs fixing — a clear reason is the fastest route to approval.",
          )}
        </p>

        <div className="w-full">
          <BaseTextArea
            label={t("folktales.actions.reasonLabel", "Reason for rejection *")}
            placeholder={t(
              "folktales.actions.reasonPlaceholder",
              "e.g. The story body ends abruptly, and the two illustrations do not match the scenes they describe.",
            )}
            value={reason}
            setValue={setReason}
            rows={4}
          />
          <p className="text-xs text-gray-400 mt-2">
            {t(
              "folktales.actions.reasonHint",
              "Point to the exact field or section that needs work. This message is shown to the contributor.",
            )}
          </p>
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
              t("folktales.actions.reject", "Reject")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default FolktaleRejectDialog;

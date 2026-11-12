"use client";

import ModalLayout from "@/features/shared/modal-layout";
import { CheckCheck, Loader } from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import { approveFolktale } from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";

const FolktaleApproveDialog = ({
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
  const [loading, setLoading] = useState(false);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const handleApprove = async () => {
    setLoading(true);
    try {
      await approveFolktale(folktaleId, tokenStorage.getAccessToken());
      toast.success(
        t("folktales.actions.approveSuccess", "Folktale approved and published"),
      );
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.actions.approveFailed", "Failed to approve folktale"),
        ),
      );
      return;
    } finally {
      setLoading(false);
    }

    setShow(false);
    // A refresh failure is already surfaced by the detail page; it must not
    // make a successful approval look like it failed.
    await Promise.resolve(onDone()).catch(() => undefined);
  };

  if (!show) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("folktales.actions.approveTitle", "Approve this folktale?")}
        </h1>

        <CheckCheck size={72} className="text-gray-txt-50 max-md:hidden" />
        <CheckCheck size={52} className="text-gray-txt-50 md:hidden" />

        <p className="font-medium text-center max-md:text-sm">
          {t(
            "folktales.actions.approveBody",
            "The folktale will go live for readers immediately. Approval does not lock core editing, but illustrations, characters and glossary terms become read-only until the folktale is archived or returned to draft.",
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
              t("folktales.actions.approve", "Approve")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default FolktaleApproveDialog;

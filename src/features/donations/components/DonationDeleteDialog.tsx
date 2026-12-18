"use client";

import React, { useState } from "react";
import { Loader, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ModalLayout from "@/features/shared/modal-layout";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { deleteDonationChannel } from "../api/donations";
import { getDonationsErrorMessage } from "../api/errors";
import type { DonationChannel } from "../model/types";

const DonationDeleteDialog = ({
  channel,
  onClose,
  onDeleted,
}: {
  channel: DonationChannel | null;
  onClose: () => void;
  onDeleted: () => Promise<void>;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!channel) return;
    setDeleting(true);
    try {
      await deleteDonationChannel(channel.id, tokenStorage.getAccessToken());
      await onDeleted();
    } catch (error) {
      toast.error(
        getDonationsErrorMessage(
          error,
          t(
            "donations.delete.failed",
            "Couldn't delete the donation channel. Please try again.",
          ),
        ),
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!channel) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex w-full flex-col items-center gap-6">
        <h2 className="text-center text-xl font-medium md:text-2xl">
          {t("donations.delete.title", "Delete donation channel?")}
        </h2>
        <Trash2 size={52} className="text-gray-txt-50" />
        <p className="max-w-full break-words text-center font-medium max-md:text-sm">
          <span className="block font-semibold">{channel.label}</span>
          {t(
            "donations.delete.body",
            "This permanently removes this donation channel. This action cannot be undone.",
          )}
        </p>
        <div className="flex w-full items-center gap-4 font-medium max-sm:flex-col">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="primary-btn flex w-full items-center justify-center gap-2 bg-base-red text-white disabled:opacity-60"
          >
            {deleting && <Loader className="h-4 w-4 animate-spin" />}
            {t("common.delete", "Delete")}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default DonationDeleteDialog;

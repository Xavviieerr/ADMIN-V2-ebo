"use client";

import ModalLayout from "@/features/shared/modal-layout";
import { Loader } from "lucide-react";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import {
  archiveFolktale,
  submitFolktale,
  unarchiveFolktale,
  withdrawFolktale,
} from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";

export type FolktaleWorkflowAction =
  | "submit"
  | "withdraw"
  | "archive"
  | "unarchive";

const COPY: Record<
  FolktaleWorkflowAction,
  { title: string; body: string; success: string; failed: string; button: string }
> = {
  submit: {
    title: "Submit this folktale for review?",
    body: "The folktale will leave your drafts and enter the moderation queue. Reviewers can approve, reject or ask for changes. Make sure the story and illustrations are complete first.",
    success: "Folktale submitted for review",
    failed: "Failed to submit folktale",
    button: "Submit for review",
  },
  withdraw: {
    title: "Withdraw this folktale from review?",
    body: "The folktale will return to your drafts so you can keep editing. Reviewers will no longer see it in the queue.",
    success: "Folktale withdrawn to drafts",
    failed: "Failed to withdraw folktale",
    button: "Withdraw",
  },
  archive: {
    title: "Archive this folktale?",
    body: "Archiving removes the folktale from the live reader while keeping its history. You can restore it later from the Archived filter.",
    success: "Folktale archived",
    failed: "Failed to archive folktale",
    button: "Archive",
  },
  unarchive: {
    title: "Restore this folktale?",
    body: "The folktale will become live again for readers, using the content it had before it was archived.",
    success: "Folktale restored",
    failed: "Failed to restore folktale",
    button: "Restore",
  },
};

const ACTIONS: Record<
  FolktaleWorkflowAction,
  (id: string, token: string | null) => Promise<unknown>
> = {
  submit: submitFolktale,
  withdraw: withdrawFolktale,
  archive: archiveFolktale,
  unarchive: unarchiveFolktale,
};

export default function FolktaleConfirmDialog({
  show,
  setShow,
  folktaleId,
  action,
  onDone,
}: {
  show: boolean;
  setShow: (value: boolean) => void;
  folktaleId: string;
  action: FolktaleWorkflowAction;
  onDone: () => Promise<void> | void;
}) {
  const [loading, setLoading] = useState(false);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const copy = COPY[action];

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await ACTIONS[action](folktaleId, tokenStorage.getAccessToken());
      toast.success(t(`folktales.actions.${action}Success`, copy.success));
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t(`folktales.actions.${action}Failed`, copy.failed),
        ),
      );
      return;
    } finally {
      setLoading(false);
    }

    setShow(false);
    // A refresh failure is already surfaced by the detail page; it must not
    // make a successful transition look like it failed.
    await Promise.resolve(onDone()).catch(() => undefined);
  };

  if (!show) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t(`folktales.actions.${action}Title`, copy.title)}
        </h1>

        <p className="font-medium text-center max-md:text-sm">
          {t(`folktales.actions.${action}Body`, copy.body)}
        </p>

        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button
            type="button"
            onClick={() => setShow(false)}
            className="secondary-btn w-full"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="primary-btn w-full flex justify-center disabled:opacity-50"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t(`folktales.actions.${action}Confirm`, copy.button)
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
}

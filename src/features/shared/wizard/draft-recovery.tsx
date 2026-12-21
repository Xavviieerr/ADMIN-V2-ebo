"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { DraftStorageError } from "../drafts/use-durable-draft";

export type DraftRecoveryProps = {
  hasPendingDraft: boolean;
  pendingSource?: "saved" | "other-tab";
  pendingUpdatedAt?: number | null;
  restoredDraft: boolean;
  storageError: DraftStorageError | null;
  onRestore: () => void;
  onDiscard: () => void;
  onDismissRestored: () => void;
  onDismissStorageError: () => void;
};

function formatTimestamp(value: number): string {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "";
  }
}

export default function DraftRecoveryPanel({
  hasPendingDraft,
  pendingSource = "saved",
  pendingUpdatedAt = null,
  restoredDraft,
  storageError,
  onRestore,
  onDiscard,
  onDismissRestored,
  onDismissStorageError,
}: DraftRecoveryProps) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const storageErrorKey =
    storageError === "quota"
      ? "common.wizard.storageQuotaError"
      : storageError === "corrupt"
        ? "common.wizard.storageCorruptError"
        : storageError === "unavailable"
          ? "common.wizard.storageUnavailableError"
          : "common.wizard.storageUnknownError";
  const storageErrorFallback =
    storageError === "quota"
      ? "Draft couldn't be saved because browser storage is full. Free up space to keep working safely."
      : storageError === "corrupt"
        ? "Your saved draft couldn't be read and was removed."
        : storageError === "unavailable"
          ? "Draft saving isn't available in this browser. Keep this tab open until you finish."
          : "Draft couldn't be saved. Keep this tab open until you finish.";

  const savedAtLabel =
    pendingUpdatedAt !== null
      ? t("common.wizard.draftSavedAt", "Last saved {time}").replace(
          "{time}",
          formatTimestamp(pendingUpdatedAt),
        )
      : null;

  return (
    <div className="flex flex-col gap-3">
      {hasPendingDraft && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-amber-400/30 bg-amber-400/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-white">
                {pendingSource === "other-tab"
                  ? t(
                      "common.wizard.draftFoundOtherTabTitle",
                      "Draft saved in another tab",
                    )
                  : t(
                      "common.wizard.draftFoundTitle",
                      "Saved draft found",
                    )}
              </p>
              <p className="mt-0.5 break-words text-xs text-gray-300">
                {pendingSource === "other-tab"
                  ? t(
                      "common.wizard.draftFoundOtherTabBody",
                      "A newer draft was saved in another tab on this device. Restore it to continue there, or discard it and keep this form.",
                    )
                  : t(
                      "common.wizard.draftFoundBody",
                      "We found a draft saved earlier on this device.",
                    )}
              </p>
              {savedAtLabel && (
                <p className="mt-1 text-xs text-gray-400">{savedAtLabel}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 max-sm:flex-col max-sm:w-full">
            <button
              type="button"
              onClick={onRestore}
              className="primary-btn !py-2 !text-sm max-sm:w-full"
            >
              {t("common.wizard.restoreDraft", "Restore draft")}
            </button>
            <button
              type="button"
              onClick={onDiscard}
              className="secondary-btn !py-2 !text-sm max-sm:w-full"
            >
              {t("common.wizard.discardDraft", "Discard draft")}
            </button>
          </div>
        </div>
      )}

      {restoredDraft && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs text-gray-300"
        >
          <span className="flex min-w-0 items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-base-green" />
            <span className="break-words">
              {t("common.wizard.draftRestored", "Restored your saved draft")}
            </span>
          </span>
          <button
            type="button"
            onClick={onDismissRestored}
            aria-label={t("common.wizard.dismiss", "Dismiss")}
            className="shrink-0 text-gray-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {storageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
        >
          <span className="min-w-0 break-words">
            {t(storageErrorKey, storageErrorFallback)}
          </span>
          <button
            type="button"
            onClick={onDismissStorageError}
            aria-label={t("common.wizard.dismiss", "Dismiss")}
            className="shrink-0 text-red-200/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

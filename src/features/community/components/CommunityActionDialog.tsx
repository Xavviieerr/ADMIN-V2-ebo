"use client";

import React, { useState } from "react";
import { Bell, Check, Eye, Loader, Trash2, X } from "lucide-react";
import ModalLayout from "@/features/shared/modal-layout";
import { BaseTextArea } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";
import type { CommunityModerationAction } from "../model/constants";
import type { CommunityFlag } from "../model/types";

type ActionCopy = {
  titleKey: string;
  titleFallback: string;
  bodyKey: string;
  bodyFallback: string;
  confirmKey: string;
  confirmFallback: string;
  tone: "primary" | "warning" | "danger";
};

const ACTION_COPY: Record<CommunityModerationAction, ActionCopy> = {
  approved: {
    titleKey: "community.actions.approveConfirmTitle",
    titleFallback: "Approve this post?",
    bodyKey: "community.actions.approveConfirmBody",
    bodyFallback:
      "This report will be closed as approved and the post will stay visible.",
    confirmKey: "community.actions.approve",
    confirmFallback: "Approve",
    tone: "primary",
  },
  reviewed: {
    titleKey: "community.actions.reviewConfirmTitle",
    titleFallback: "Mark as reviewed?",
    bodyKey: "community.actions.reviewConfirmBody",
    bodyFallback:
      "This report will be marked as reviewed without changing the post.",
    confirmKey: "community.actions.markReviewed",
    confirmFallback: "Mark reviewed",
    tone: "primary",
  },
  dismissed: {
    titleKey: "community.actions.dismissConfirmTitle",
    titleFallback: "Dismiss this report?",
    bodyKey: "community.actions.dismissConfirmBody",
    bodyFallback:
      "This report will be dismissed and the post will stay visible.",
    confirmKey: "community.actions.dismiss",
    confirmFallback: "Dismiss",
    tone: "primary",
  },
  warn_user: {
    titleKey: "community.actions.warnConfirmTitle",
    titleFallback: "Warn this user?",
    bodyKey: "community.actions.warnConfirmBody",
    bodyFallback: "The post author will receive the warning message below.",
    confirmKey: "community.actions.warnUser",
    confirmFallback: "Warn user",
    tone: "warning",
  },
  removed: {
    titleKey: "community.actions.removeConfirmTitle",
    titleFallback: "Remove this post?",
    bodyKey: "community.actions.removeConfirmBody",
    bodyFallback:
      "This will mark the report as removed and hide the post from the community.",
    confirmKey: "community.actions.remove",
    confirmFallback: "Remove post",
    tone: "danger",
  },
};

const ACTION_ICON: Record<CommunityModerationAction, React.ReactNode> = {
  approved: <Check className="h-4 w-4" />,
  reviewed: <Eye className="h-4 w-4" />,
  dismissed: <X className="h-4 w-4" />,
  warn_user: <Bell className="h-4 w-4" />,
  removed: <Trash2 className="h-4 w-4" />,
};

const CommunityActionDialog = ({
  flag,
  action,
  onClose,
  onConfirm,
}: {
  flag: CommunityFlag;
  action: CommunityModerationAction;
  onClose: () => void;
  onConfirm: (input: { notes?: string; warnMessage?: string }) => Promise<boolean>;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [notes, setNotes] = useState("");
  const [warnMessage, setWarnMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const copy = ACTION_COPY[action];
  const requiresWarning = action === "warn_user";
  const postTitle =
    flag.targetPost?.title?.trim() || t("community.table.untitledPost", "Untitled post");

  const confirmClass =
    copy.tone === "danger"
      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
      : copy.tone === "warning"
        ? "inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#171717] transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
        : "primary-btn inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60";

  const handleSubmit = async () => {
    if (requiresWarning && !warnMessage.trim()) {
      toast.error(
        t("community.actions.warnMessageRequired", "A warning message is required."),
      );
      return;
    }

    setLoading(true);
    try {
      const ok = await onConfirm({
        notes: notes.trim() || undefined,
        warnMessage: requiresWarning ? warnMessage.trim() : undefined,
      });
      if (!ok) return;
    } catch {
      toast.error(
        t("community.actions.error", "Something went wrong. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalLayout size="2xl" onClose={loading ? undefined : onClose}>
      <div className="flex w-full flex-col gap-5">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              copy.tone === "danger"
                ? "bg-red-500/15 text-red-300"
                : copy.tone === "warning"
                  ? "bg-amber-400/15 text-amber-300"
                  : "bg-foreground-50/15 text-foreground-50"
            }`}
          >
            {ACTION_ICON[action]}
          </span>
          <div className="min-w-0">
            <h2 id="community-action-title" className="text-lg font-semibold text-white">
              {t(copy.titleKey, copy.titleFallback)}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-gray-400">
              {t(copy.bodyKey, copy.bodyFallback)}
            </p>
            <p className="mt-2 truncate text-xs text-gray-500" title={postTitle}>
              {postTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label={t("common.close", "Close")}
            className="ml-auto rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/10 p-4">
          <BaseTextArea
            label={t("community.actions.notes", "Internal notes")}
            value={notes}
            setValue={setNotes}
            placeholder={t(
              "community.actions.notesPlaceholder",
              "Add an internal note for other moderators...",
            )}
            maxLength={1000}
            rows={3}
            styling="w-full"
          />
        </div>

        {requiresWarning && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
            <BaseTextArea
              label={t("community.actions.warnMessage", "Warning message")}
              value={warnMessage}
              setValue={setWarnMessage}
              placeholder={t(
                "community.actions.warnMessagePlaceholder",
                "Explain why this post is being flagged...",
              )}
              maxLength={1000}
              rows={4}
              styling="w-full"
            />
            <p className="mt-2 text-xs text-amber-200/70">
              {t(
                "community.actions.warnMessageRequired",
                "A warning message is required.",
              )}
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="secondary-btn justify-center disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className={confirmClass}
          >
            {loading ? <Loader className="h-4 w-4 animate-spin" /> : ACTION_ICON[action]}
            {loading
              ? t("community.actions.saving", "Saving...")
              : t(copy.confirmKey, copy.confirmFallback)}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default CommunityActionDialog;

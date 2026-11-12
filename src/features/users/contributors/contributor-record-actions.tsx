"use client";

import { useState } from "react";
import { CheckCheck, Pause, X } from "lucide-react";
import { toast } from "sonner";
import { getErrorMessage } from "@/utils/errorHandler";
import {
  useApproveContributorMutation,
  useRejectContributorMutation,
  useSuspendContributorMutation,
} from "@/slice/requestSlice";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { ActionModal } from "../components";
import type { ContributorStatus } from "../types";

type ContributorRecordActionsProps = {
  contributorId: string;
  status: ContributorStatus;
  size?: "sm" | "md";
};

/**
 * Approve / reject / suspend actions for a single contributor record.
 * Rejected and suspended records are read-only. Pending records can be
 * approved or rejected, approved records can be suspended.
 */
const ContributorRecordActions = ({
  contributorId,
  status,
  size = "sm",
}: ContributorRecordActionsProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [approveContributor, { isLoading: isApproving }] =
    useApproveContributorMutation();
  const [rejectContributor, { isLoading: isRejecting }] =
    useRejectContributorMutation();
  const [suspendContributor, { isLoading: isSuspending }] =
    useSuspendContributorMutation();

  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showSuspend, setShowSuspend] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [suspendReason, setSuspendReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);

  if (status === "rejected" || status === "suspended") return null;

  const buttonClass =
    size === "md"
      ? "px-4 py-2.5 text-sm"
      : "px-3 py-1.5 text-xs";

  const handleApprove = async () => {
    try {
      await approveContributor({ contributorId }).unwrap();
      toast.success(
        t("messages.contributorApprovedToast", "Contributor approved successfully"),
      );
      setShowApprove(false);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToApproveContributorToast", "Failed to approve contributor"),
        ),
      );
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      setReasonError(
        t("common.pleaseProvideReason", "Please provide a reason"),
      );
      return;
    }
    setReasonError(null);
    try {
      await rejectContributor({
        contributorId,
        reason: rejectReason.trim(),
      }).unwrap();
      toast.success(
        t("messages.contributorRejectedToast", "Contributor rejected successfully"),
      );
      setShowReject(false);
      setRejectReason("");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToRejectContributorToast", "Failed to reject contributor"),
        ),
      );
    }
  };

  const handleSuspend = async () => {
    if (!suspendReason.trim()) {
      setReasonError(
        t("common.pleaseProvideReason", "Please provide a reason"),
      );
      return;
    }
    setReasonError(null);
    try {
      await suspendContributor({
        contributorId,
        reason: suspendReason.trim(),
      }).unwrap();
      toast.success(
        t("messages.contributorSuspendedToast", "Contributor suspended successfully"),
      );
      setShowSuspend(false);
      setSuspendReason("");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t("messages.failedToSuspendContributorToast", "Failed to suspend contributor"),
        ),
      );
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "pending" ? (
        <>
          <button
            type="button"
            onClick={() => setShowReject(true)}
            className={`flex items-center gap-1.5 rounded-md bg-white font-medium text-red-600 transition-colors hover:bg-gray-100 ${buttonClass}`}
          >
            <X size={16} />
            {t("common.reject", "Reject")}
          </button>
          <button
            type="button"
            onClick={() => setShowApprove(true)}
            className={`flex items-center gap-1.5 rounded-md bg-green-600 font-medium text-white transition-colors hover:bg-green-700 ${buttonClass}`}
          >
            <CheckCheck size={16} />
            {t("common.approve", "Approve")}
          </button>
        </>
      ) : null}

      {status === "approved" ? (
        <button
          type="button"
          onClick={() => setShowSuspend(true)}
          className={`flex items-center gap-1.5 rounded-md bg-white font-medium text-yellow-600 transition-colors hover:bg-gray-100 ${buttonClass}`}
        >
          <Pause size={16} />
          {t("common.suspendScope", "Suspend scope")}
        </button>
      ) : null}

      <ActionModal
        open={showApprove}
        onOpenChange={setShowApprove}
        title={t("common.approveScopeTitle", "Approve this scope?")}
        description={t(
          "common.approveScopeConfirm",
          "This contributor will gain access for this scope.",
        )}
        cancelLabel={t("common.cancel", "Cancel")}
        confirmLabel={t("common.approve", "Approve")}
        confirmClassName="bg-green-600 hover:bg-green-700 text-white"
        pending={isApproving}
        onConfirm={handleApprove}
      />

      <ActionModal
        open={showReject}
        onOpenChange={(open) => {
          setShowReject(open);
          if (!open) setReasonError(null);
        }}
        title={t("common.rejectScopeTitle", "Reject this scope?")}
        description={t(
          "common.rejectScopeConfirm",
          "This scope application will be rejected.",
        )}
        showReason
        reasonLabel={t("common.reason", "Reason")}
        reasonPlaceholder={t(
          "common.enterReasonReject",
          "Enter reason for rejecting contributor",
        )}
        reason={rejectReason}
        reasonError={reasonError}
        onReasonChange={(value) => {
          setRejectReason(value);
          if (reasonError) setReasonError(null);
        }}
        cancelLabel={t("common.cancel", "Cancel")}
        confirmLabel={t("common.reject", "Reject")}
        confirmClassName="bg-red-500 hover:bg-red-600 text-white"
        pending={isRejecting}
        onConfirm={handleReject}
      />

      <ActionModal
        open={showSuspend}
        onOpenChange={(open) => {
          setShowSuspend(open);
          if (!open) setReasonError(null);
        }}
        title={t("common.suspendScopeTitle", "Suspend this scope?")}
        description={t(
          "common.suspendScopeConfirm",
          "This contributor will lose access for this scope.",
        )}
        showReason
        reasonLabel={t("common.reason", "Reason")}
        reasonPlaceholder={t(
          "common.enterReasonSuspend",
          "Enter reason for suspending contributor",
        )}
        reason={suspendReason}
        reasonError={reasonError}
        onReasonChange={(value) => {
          setSuspendReason(value);
          if (reasonError) setReasonError(null);
        }}
        cancelLabel={t("common.cancel", "Cancel")}
        confirmLabel={t("common.suspendScope", "Suspend scope")}
        confirmClassName="bg-yellow-500 hover:bg-yellow-600 text-white"
        pending={isSuspending}
        onConfirm={handleSuspend}
      />
    </div>
  );
};

export default ContributorRecordActions;

"use client";

import React from "react";
import { BaseTextArea, PermissionGate } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ClaimDecisionController } from "./useClaimDecision";

/** Close/approve/reject actions and their inline confirmation forms. */
const ClaimDecisionPanel = ({
  controller,
  onClose,
}: {
  controller: ClaimDecisionController;
  onClose: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    isPending,
    confirming,
    setConfirming,
    reason,
    setReason,
    busy,
    handleApprove,
    handleReject,
  } = controller;

  return (
    <>
      <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
        <button onClick={onClose} className="secondary-btn w-full">
          {t("common.close", "Close")}
        </button>
        {isPending && (
          <PermissionGate permission="moderate_place">
            <div className="flex items-center gap-4 w-full max-sm:flex-col">
              <button
                onClick={() => setConfirming("approve")}
                disabled={busy}
                className="primary-btn text-sm h-15 bg-base-green text-white w-full flex justify-center disabled:opacity-50"
              >
                {t("places.claims.actions.approveClaim", "Approve Claim")}
              </button>
              <button
                onClick={() => setConfirming("reject")}
                disabled={busy}
                className="primary-btn text-sm h-15 bg-base-red text-white w-full flex justify-center disabled:opacity-50"
              >
                {t("places.claims.actions.rejectClaim", "Reject Claim")}
              </button>
            </div>
          </PermissionGate>
        )}
      </div>

      {confirming === "approve" && (
        <div className="flex flex-col items-center w-full gap-4 border-t border-white/10 pt-4">
          <p className="font-medium text-center max-md:text-sm">
            {t("places.claims.actions.approveTitle", "Approve Ownership Claim")}
          </p>
          <p className="text-sm text-gray-300 text-center">
            {t(
              "places.claims.actions.approveBody",
              "Approve this claim? Ownership of the business profile will be assigned to the claimant.",
            )}
          </p>
          <div className="flex items-center gap-4 w-full max-sm:flex-col">
            <button
              onClick={() => setConfirming(null)}
              className="secondary-btn w-full"
            >
              {t("common.cancel", "Cancel")}
            </button>
            <button
              onClick={handleApprove}
              disabled={busy}
              className="primary-btn bg-base-green text-white w-full flex justify-center disabled:opacity-50"
            >
              {t("places.actions.approve", "Approve")}
            </button>
          </div>
        </div>
      )}

      {confirming === "reject" && (
        <div className="flex flex-col items-center w-full gap-4 border-t border-white/10 pt-4">
          <p className="font-medium text-center max-md:text-sm">
            {t("places.claims.actions.rejectTitle", "Reject Ownership Claim")}
          </p>
          <p className="text-sm text-gray-300 text-center">
            {t("places.claims.actions.rejectBody", "Reject this claim? A reason is required.")}
          </p>
          <div className="w-full">
            <BaseTextArea
              label={t("places.actions.reasonLabel", "Reason")}
              rows={3}
              placeholder={t(
                "places.actions.reasonPlaceholder",
                "Enter reason for rejecting",
              )}
              value={reason}
              setValue={(v) => setReason(v)}
            />
          </div>
          <div className="flex items-center gap-4 w-full max-sm:flex-col">
            <button
              onClick={() => setConfirming(null)}
              className="secondary-btn w-full"
            >
              {t("common.cancel", "Cancel")}
            </button>
            <button
              onClick={handleReject}
              disabled={busy}
              className="primary-btn bg-base-red text-white w-full flex justify-center disabled:opacity-50"
            >
              {t("places.actions.reject", "Reject")}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ClaimDecisionPanel;

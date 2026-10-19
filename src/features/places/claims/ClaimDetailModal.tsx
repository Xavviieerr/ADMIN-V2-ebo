"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BaseTextArea, ErrorWidget, PermissionGate } from "@/features/shared";
import ModalLayout from "@/features/shared/modal-layout";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import type { OwnershipClaim } from "../model/types";
import { approveClaim, rejectClaim } from "../api/places";
import { getPlaceErrorMessage } from "../api/errors";
import { PLACE_VALIDATION_EN, validateReason } from "../model/validation";
import { claimClaimantLabel, resolveClaimPlace } from "./claim-place";

// Full claim details in a modal. Approve/Reject are only offered for pending
// claims and are permission-gated; the backend stays authoritative and 403s
// surface as toasts. On success the parent is notified so it can refresh the
// affected row in place.
const ClaimDetailModal = ({
  claim,
  onClose,
  onUpdated,
}: {
  claim: OwnershipClaim;
  onClose: () => void;
  onUpdated: (claim: OwnershipClaim) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [confirming, setConfirming] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isPending = (claim.status ?? "").toLowerCase() === "pending";
  const { placeId, placeName, isLinkable } = resolveClaimPlace(claim);

  const handleApprove = async () => {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const updated = await approveClaim(claim.id, tokenStorage.getAccessToken());
      toast.success(t("places.claims.actions.approveSuccess", "Claim approved successfully"));
      setConfirming(null);
      onUpdated(updated ?? claim);
      onClose();
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.claims.actions.approveFailed", "Failed to approve claim"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (busy) return;
    // Required rejection reason, validated before the request goes out.
    const reasonError = validateReason(reason);
    if (reasonError) {
      setError(
        t(reasonError, PLACE_VALIDATION_EN[reasonError] ?? reasonError) ||
          t(
            "places.claims.actions.reasonRequired",
            "A rejection reason is required",
          ),
      );
      return;
    }
    setError("");
    setBusy(true);
    try {
      const updated = await rejectClaim(claim.id, reason.trim(), tokenStorage.getAccessToken());
      toast.success(t("places.claims.actions.rejectSuccess", "Claim rejected successfully"));
      setConfirming(null);
      onUpdated(updated ?? claim);
      onClose();
    } catch (err) {
      const msg = getPlaceErrorMessage(
        err,
        t("places.claims.actions.rejectFailed", "Failed to reject claim"),
      );
      setError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const DetailRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-1 w-full">
      <p className="text-xs text-gray-400">{label}</p>
      <div className="text-sm text-white">{children}</div>
    </div>
  );

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("places.claims.detail.title", "Claim Details")}
        </h1>

        <ErrorWidget message={error} action={() => setError("")} />

        {/* Claimant */}
        <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
          <p className="text-sm font-medium text-gray-300">
            {t("places.claims.detail.claimantTitle", "Claimant")}
          </p>
          <DetailRow label={t("common.username", "Username")}>
            {claim.user?.username ?? claim.user?.email ?? claim.userId}
          </DetailRow>
          {claim.user?.email && (
            <DetailRow label={t("common.email", "Email")}>{claim.user.email}</DetailRow>
          )}
          <DetailRow label={t("common.userId", "User ID")}>{claim.userId}</DetailRow>
        </div>

        {/* Business profile + place */}
        <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
          <p className="text-sm font-medium text-gray-300">
            {t("places.claims.detail.businessTitle", "Business Profile")}
          </p>
          <DetailRow label={t("places.claims.detail.businessProfileId", "Business Profile ID")}>
            {claim.businessProfileId}
          </DetailRow>
          {claim.businessProfile?.email && (
            <DetailRow label={t("common.email", "Email")}>{claim.businessProfile.email}</DetailRow>
          )}
          {claim.businessProfile?.phoneNumber && (
            <DetailRow label={t("common.phone", "Phone")}>
              {claim.businessProfile.phoneNumber}
            </DetailRow>
          )}
          <DetailRow label={t("places.claims.detail.placeTitle", "Associated Place")}>
            {isLinkable ? (
              <Link
                href={`/guonopedia/places/${placeId}`}
                className="underline hover:text-gray-txt-50"
              >
                {placeName ?? placeId}
              </Link>
            ) : (
              <span className="text-gray-400">
                {t("places.claims.detail.noPlace", "Not linked to a place")}
              </span>
            )}
          </DetailRow>
        </div>

        {/* Claim content */}
        <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
          <DetailRow label={t("places.claims.detail.statusTitle", "Status")}>
            <StatusCard status={claim.status} />
          </DetailRow>
          <DetailRow label={t("places.claims.detail.submittedTitle", "Submitted")}>
            {claim.createdAt ? new Date(claim.createdAt).toLocaleString() : "—"}
          </DetailRow>
          <DetailRow label={t("places.claims.detail.noteTitle", "Submitted Note")}>
            {claim.note ? (
              <span className="whitespace-pre-wrap">{claim.note}</span>
            ) : (
              <span className="text-gray-400">
                {t("places.claims.detail.noNote", "No note provided")}
              </span>
            )}
          </DetailRow>
          <DetailRow label={t("places.claims.detail.proofsTitle", "Proof Documents")}>
            {(claim.proofDocuments ?? []).length > 0 ? (
              <ul className="flex flex-col gap-1 list-disc list-inside">
                {claim.proofDocuments!.map((doc, i) => (
                  <li key={`${doc}-${i}`} className="break-all">
                    {doc}
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-gray-400">
                {t("places.claims.detail.noProofs", "No proof documents provided")}
              </span>
            )}
          </DetailRow>
          {claim.rejectionReason && (
            <DetailRow label={t("places.claims.detail.rejectionLabel", "Rejection Reason")}>
              <span className="text-red-400">{claim.rejectionReason}</span>
            </DetailRow>
          )}
          {claim.reviewedBy && (
            <DetailRow label={t("places.claims.detail.reviewedLabel", "Reviewed")}>
              {claim.reviewedBy}
            </DetailRow>
          )}
        </div>

        {/* Actions */}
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
                  className="primary-btn bg-base-green text-white w-full flex justify-center disabled:opacity-50"
                >
                  {t("places.claims.actions.approveClaim", "Approve Claim")}
                </button>
                <button
                  onClick={() => setConfirming("reject")}
                  disabled={busy}
                  className="primary-btn bg-base-red text-white w-full flex justify-center disabled:opacity-50"
                >
                  {t("places.claims.actions.rejectClaim", "Reject Claim")}
                </button>
              </div>
            </PermissionGate>
          )}
        </div>

        {/* Approve confirmation */}
        {confirming === "approve" && (
          <div className="flex flex-col items-center w-full gap-4 border-t border-white/10 pt-4">
            <p className="font-medium text-center max-md:text-sm">
              {t(
                "places.claims.actions.approveTitle",
                "Approve Ownership Claim",
              )}
            </p>
            <p className="text-sm text-gray-300 text-center">
              {t(
                "places.claims.actions.approveBody",
                "Approve this claim? Ownership of the business profile will be assigned to the claimant.",
              )}
            </p>
            <div className="flex items-center gap-4 w-full max-sm:flex-col">
              <button onClick={() => setConfirming(null)} className="secondary-btn w-full">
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

        {/* Reject with required reason */}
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
                placeholder={t("places.actions.reasonPlaceholder", "Enter reason for rejecting")}
                value={reason}
                setValue={(v) => setReason(v)}
              />
            </div>
            <div className="flex items-center gap-4 w-full max-sm:flex-col">
              <button onClick={() => setConfirming(null)} className="secondary-btn w-full">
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
      </div>
    </ModalLayout>
  );
};

export default ClaimDetailModal;

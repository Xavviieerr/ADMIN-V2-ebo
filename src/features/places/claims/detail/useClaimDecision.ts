"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import type { OwnershipClaim } from "../../model/types";
import { approveClaim, rejectClaim } from "../../api/places";
import { getPlaceErrorMessage } from "../../api/errors";
import { PLACE_VALIDATION_EN, validateReason } from "../../model/validation";
import { resolveClaimPlace } from "../claim-place";

export type ClaimDecision = "approve" | "reject";

/**
 * Approve/reject state and API calls for one claim.
 *
 * The backend stays authoritative: 403s and validation errors surface as
 * toasts, and the parent is notified only after a successful response.
 */
export function useClaimDecision({
  claim,
  onClose,
  onUpdated,
}: {
  claim: OwnershipClaim;
  onClose: () => void;
  onUpdated: (claim: OwnershipClaim) => void;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [confirming, setConfirming] = useState<ClaimDecision | null>(null);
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
      toast.success(
        t("places.claims.actions.approveSuccess", "Claim approved successfully"),
      );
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
      const updated = await rejectClaim(
        claim.id,
        reason.trim(),
        tokenStorage.getAccessToken(),
      );
      toast.success(
        t("places.claims.actions.rejectSuccess", "Claim rejected successfully"),
      );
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

  return {
    isPending,
    placeId,
    placeName,
    isLinkable,
    confirming,
    setConfirming,
    reason,
    setReason,
    error,
    clearError: () => setError(""),
    busy,
    handleApprove,
    handleReject,
  };
}

export type ClaimDecisionController = ReturnType<typeof useClaimDecision>;

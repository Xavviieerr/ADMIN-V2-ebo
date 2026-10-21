"use client";

import React from "react";
import { ErrorWidget } from "@/features/shared";
import ModalLayout from "@/features/shared/modal-layout";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { OwnershipClaim } from "../model/types";
import ClaimantPanel from "./detail/ClaimantPanel";
import ClaimProfilePanel from "./detail/ClaimProfilePanel";
import ClaimContentPanel from "./detail/ClaimContentPanel";
import ClaimDecisionPanel from "./detail/ClaimDecisionPanel";
import { useClaimDecision } from "./detail/useClaimDecision";

// Full claim details in a modal. Approve/Reject are only offered for pending
// claims and are permission-gated; the backend stays authoritative and 403s
// surface as toasts. On success the parent is notified so it can refresh the
// affected row in place. State lives in `useClaimDecision`.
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
  const controller = useClaimDecision({ claim, onClose, onUpdated });

  return (
    <ModalLayout size="2xl" onClose={onClose}>
      <div className="flex flex-col overflow-y-auto custom-scrollbar items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl">
          {t("places.claims.detail.title", "Claim Details")}
        </h1>

        <ErrorWidget message={controller.error} action={controller.clearError} />

        <ClaimantPanel claim={claim} />

        <ClaimProfilePanel
          claim={claim}
          placeId={controller.placeId}
          placeName={controller.placeName}
          isLinkable={controller.isLinkable}
        />

        <ClaimContentPanel claim={claim} />

        <ClaimDecisionPanel controller={controller} onClose={onClose} />
      </div>
    </ModalLayout>
  );
};

export default ClaimDetailModal;

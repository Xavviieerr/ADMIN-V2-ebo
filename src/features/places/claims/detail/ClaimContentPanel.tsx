"use client";

import React from "react";
import { StatusCard } from "@/features/shared";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { OwnershipClaim } from "../../model/types";
import ClaimDetailRow from "./ClaimDetailRow";

/** Claim status, note, proofs and review metadata. */
const ClaimContentPanel = ({ claim }: { claim: OwnershipClaim }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
      <ClaimDetailRow label={t("places.claims.detail.statusTitle", "Status")}>
        <StatusCard status={claim.status} />
      </ClaimDetailRow>
      <ClaimDetailRow label={t("places.claims.detail.submittedTitle", "Submitted")}>
        {claim.createdAt ? new Date(claim.createdAt).toLocaleString() : "—"}
      </ClaimDetailRow>
      <ClaimDetailRow label={t("places.claims.detail.noteTitle", "Submitted Note")}>
        {claim.note ? (
          <span className="whitespace-pre-wrap">{claim.note}</span>
        ) : (
          <span className="text-gray-400">
            {t("places.claims.detail.noNote", "No note provided")}
          </span>
        )}
      </ClaimDetailRow>
      <ClaimDetailRow
        label={t("places.claims.detail.proofsTitle", "Proof Documents")}
      >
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
      </ClaimDetailRow>
      {claim.rejectionReason && (
        <ClaimDetailRow
          label={t("places.claims.detail.rejectionLabel", "Rejection Reason")}
        >
          <span className="text-red-400">{claim.rejectionReason}</span>
        </ClaimDetailRow>
      )}
      {claim.reviewedBy && (
        <ClaimDetailRow label={t("places.claims.detail.reviewedLabel", "Reviewed")}>
          {claim.reviewedBy}
        </ClaimDetailRow>
      )}
    </div>
  );
};

export default ClaimContentPanel;

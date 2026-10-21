"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { OwnershipClaim } from "../../model/types";
import ClaimDetailRow from "./ClaimDetailRow";

/** Claimant identity block. */
const ClaimantPanel = ({ claim }: { claim: OwnershipClaim }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
      <p className="text-sm font-medium text-gray-300">
        {t("places.claims.detail.claimantTitle", "Claimant")}
      </p>
      <ClaimDetailRow label={t("common.username", "Username")}>
        {claim.user?.username ?? claim.user?.email ?? claim.userId}
      </ClaimDetailRow>
      {claim.user?.email && (
        <ClaimDetailRow label={t("common.email", "Email")}>
          {claim.user.email}
        </ClaimDetailRow>
      )}
      <ClaimDetailRow label={t("common.userId", "User ID")}>
        {claim.userId}
      </ClaimDetailRow>
    </div>
  );
};

export default ClaimantPanel;

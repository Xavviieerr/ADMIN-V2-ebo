"use client";

import React from "react";
import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { OwnershipClaim } from "../../model/types";
import { placeDetailHref } from "../../model/routes";
import { claimBusinessProfileId } from "../claim-place";
import ClaimDetailRow from "./ClaimDetailRow";

/** Business profile + associated place block. */
const ClaimProfilePanel = ({
  claim,
  placeId,
  placeName,
  isLinkable,
}: {
  claim: OwnershipClaim;
  placeId: string | null;
  placeName: string | null;
  isLinkable: boolean;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col gap-4 w-full bg-secondary-bg rounded-md p-4">
      <p className="text-sm font-medium text-gray-300">
        {t("places.claims.detail.businessTitle", "Business Profile")}
      </p>
      <ClaimDetailRow
        label={t("places.claims.detail.businessProfileId", "Business Profile ID")}
      >
        {claimBusinessProfileId(claim) || "—"}
      </ClaimDetailRow>
      {claim.businessProfile?.email && (
        <ClaimDetailRow label={t("common.email", "Email")}>
          {claim.businessProfile.email}
        </ClaimDetailRow>
      )}
      {claim.businessProfile?.phoneNumber && (
        <ClaimDetailRow label={t("common.phone", "Phone")}>
          {claim.businessProfile.phoneNumber}
        </ClaimDetailRow>
      )}
      <ClaimDetailRow
        label={t("places.claims.detail.placeTitle", "Associated Place")}
      >
        {isLinkable && placeId ? (
          <Link
            href={placeDetailHref(placeId)}
            className="underline hover:text-gray-txt-50"
          >
            {placeName ?? placeId}
          </Link>
        ) : (
          <span className="text-gray-400">
            {t("places.claims.detail.noPlace", "Not linked to a place")}
          </span>
        )}
      </ClaimDetailRow>
    </div>
  );
};

export default ClaimProfilePanel;

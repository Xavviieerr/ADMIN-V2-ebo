"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { StatusCard } from "@/features/shared";
import type { OwnershipClaim } from "../model/types";
import { claimClaimantLabel, claimPlaceLabel, resolveClaimPlace } from "./claim-place";
import { placeDetailHref } from "../model/routes";

/** Mobile claims cards. */
const ClaimsMobileCards = ({
  claims,
  emptyText,
  onOpen,
}: {
  claims: OwnershipClaim[];
  emptyText: string;
  onOpen: (claim: OwnershipClaim) => void;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (claims.length === 0) {
    return <div className="lg:hidden text-center w-full mt-10 pb-6">{emptyText}</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {claims.map((claim) => {
        const { placeId, isLinkable } = resolveClaimPlace(claim);
        return (
          <div
            key={claim.id}
            className="lg:hidden bg-[#1E1E1E] rounded-lg border border-white/10 p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {isLinkable && placeId ? (
                    <button
                      type="button"
                      onClick={() => router.push(placeDetailHref(placeId))}
                      className="underline hover:text-gray-txt-50 text-left"
                    >
                      {claimPlaceLabel(claim)}
                    </button>
                  ) : (
                    <span className="font-mono text-xs text-gray-300">
                      {claimPlaceLabel(claim)}
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-300 mt-1">{claimClaimantLabel(claim)}</p>
              </div>
              <StatusCard status={claim.status} />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs text-gray-400">
                {claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : "—"}
              </span>
              <button
                type="button"
                onClick={() => onOpen(claim)}
                className="secondary-btn py-1.5 px-4 text-sm"
              >
                {t("places.claims.view", "View claim")}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ClaimsMobileCards;

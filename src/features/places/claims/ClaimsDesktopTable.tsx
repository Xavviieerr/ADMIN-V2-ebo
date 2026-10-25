"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { StatusCard } from "@/features/shared";
import type { OwnershipClaim } from "../model/types";
import { claimClaimantLabel, claimPlaceLabel, resolveClaimPlace } from "./claim-place";
import { placeDetailHref } from "../model/routes";

/** Desktop claims table. */
const ClaimsDesktopTable = ({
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

  return (
    <div className="hidden lg:block bg-[#1E1E1E] rounded overflow-hidden w-full">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[720px]">
          <thead className="bg-gray-txt-100 border-b border-white/10 text-sm sm:text-base font-medium">
            <tr>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("places.claims.table.place", "Place")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("places.claims.table.claimant", "Claimant")}
              </th>
              <th scope="col" className="p-5 text-left font-medium text-white">
                {t("places.claims.table.submitted", "Submitted")}
              </th>
              <th scope="col" className="p-5 text-right font-medium text-white">
                {t("places.claims.table.status", "Status")}
              </th>
              <th scope="col" className="p-5 text-right font-medium text-white">
                {t("places.claims.table.actions", "Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {claims.length > 0 ? (
              claims.map((claim) => {
                const { placeId, isLinkable } = resolveClaimPlace(claim);
                return (
                  <tr key={claim.id} className="hover:bg-[#2a2a2a]/50 transition-colors">
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-white font-medium">
                      {isLinkable && placeId ? (
                        <button
                          type="button"
                          onClick={() => router.push(placeDetailHref(placeId))}
                          className="underline hover:text-gray-txt-50 text-left cursor-pointer"
                        >
                          {claimPlaceLabel(claim)}
                        </button>
                      ) : (
                        <span className="text-gray-300 font-mono text-xs">
                          {claimPlaceLabel(claim)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {claimClaimantLabel(claim)}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-gray-300 font-medium">
                      {claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-right font-medium">
                      <StatusCard status={claim.status} />
                    </td>
                    <td className="px-4 xl:px-6 py-3 xl:py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpen(claim)}
                        className="secondary-btn py-1.5 px-4 text-sm"
                      >
                        {t("places.claims.view", "View claim")}
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 xl:px-6 py-10 text-center text-sm text-gray-300"
                >
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ClaimsDesktopTable;

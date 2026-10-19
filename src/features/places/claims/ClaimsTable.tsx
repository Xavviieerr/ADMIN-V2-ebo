"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { StatusCard } from "@/features/shared";
import type { OwnershipClaim } from "../model/types";
import { claimClaimantLabel, claimPlaceLabel, resolveClaimPlace } from "./claim-place";
import ClaimDetailModal from "./ClaimDetailModal";

// Desktop table + mobile cards for the claims queue. Rows open a detail
// modal; approve/reject happen inside it and report back via onUpdated so the
// affected row refreshes in place without a full list refetch.
const ClaimsTable: React.FC<{
  data: OwnershipClaim[];
  emptyMessage?: string;
}> = ({ data, emptyMessage }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const [claims, setClaims] = useState<OwnershipClaim[]>(data ?? []);
  const [selected, setSelected] = useState<OwnershipClaim | null>(null);

  // Keep local state in sync when the server hands down a fresh page.
  React.useEffect(() => {
    setClaims(data ?? []);
  }, [data]);

  const handleUpdated = (updated: OwnershipClaim) => {
    setClaims((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setSelected(null);
  };

  const emptyText =
    emptyMessage ?? t("places.claims.empty", "No ownership claims found");

  return (
    <>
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
                  const { isLinkable } = resolveClaimPlace(claim);
                  return (
                    <tr key={claim.id} className="hover:bg-[#2a2a2a]/50 transition-colors">
                      <td className="px-4 xl:px-6 py-3 xl:py-4 text-xs sm:text-sm text-white font-medium">
                        {isLinkable ? (
                          <button
                            type="button"
                            onClick={() => router.push(`/guonopedia/places/${claim.place!.id}`)}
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
                          onClick={() => setSelected(claim)}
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

      {/* Mobile cards */}
      {claims.length === 0 ? (
        <div className="lg:hidden text-center w-full mt-10 pb-6">{emptyText}</div>
      ) : (
        <div className="flex flex-col gap-4">
          {claims.map((claim) => {
            const { isLinkable } = resolveClaimPlace(claim);
            return (
              <div
                key={claim.id}
                className="lg:hidden bg-[#1E1E1E] rounded-lg border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {isLinkable ? (
                        <button
                          type="button"
                          onClick={() => router.push(`/guonopedia/places/${claim.place!.id}`)}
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
                    onClick={() => setSelected(claim)}
                    className="secondary-btn py-1.5 px-4 text-sm"
                  >
                    {t("places.claims.view", "View claim")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <ClaimDetailModal
          claim={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </>
  );
};

export default ClaimsTable;

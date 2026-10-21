"use client";

import React, { useState } from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { OwnershipClaim } from "../model/types";
import ClaimsDesktopTable from "./ClaimsDesktopTable";
import ClaimsMobileCards from "./ClaimsMobileCards";
import ClaimDetailModal from "./ClaimDetailModal";

// Desktop table + mobile cards for the claims queue. Rows open a detail
// modal; approve/reject happen inside it and report back via onUpdated so the
// affected row refreshes in place without a full list refetch.
const ClaimsTable: React.FC<{
  data: OwnershipClaim[];
  emptyMessage?: string;
}> = ({ data, emptyMessage }) => {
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
      <ClaimsDesktopTable claims={claims} emptyText={emptyText} onOpen={setSelected} />
      <ClaimsMobileCards claims={claims} emptyText={emptyText} onOpen={setSelected} />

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

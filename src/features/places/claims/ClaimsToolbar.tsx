"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useRouter, useSearchParams } from "next/navigation";
import FilterDropdown from "../list/FilterDropdown";
import { CLAIM_STATUS_OPTIONS, type FilterOption } from "../model/filter-options";
import { PLACES_CLAIMS_PATH } from "../model/routes";

// Status filter for the claims queue. Writes to the URL so the view stays
// shareable and survives refresh, and always resets to page 1 on change.
const ClaimsToolbar: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const status = searchParams.get("status") ?? "";

  const tx = (options: FilterOption[]) =>
    options.map((item) => ({
      ...item,
      label: item.labelKey ? t(item.labelKey, item.label) : item.label,
    }));

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("status", value);
    else params.delete("status");
    params.set("page", "1");
    router.replace(`${PLACES_CLAIMS_PATH}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-wrap items-center gap-4 w-full mt-8 mb-5">
      <FilterDropdown
        id="claims-status-filter"
        prefix={t("common.status", "Status")}
        value={status}
        options={tx(CLAIM_STATUS_OPTIONS)}
        onChange={handleStatusChange}
      />
    </div>
  );
};

export default ClaimsToolbar;

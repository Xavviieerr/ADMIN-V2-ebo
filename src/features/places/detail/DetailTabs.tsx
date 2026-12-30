"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { placeTabHref } from "../model/routes";

export type DetailTab = "overview" | "related" | "reviews" | "nearby";

// Tab bar for the detail workspace. Tab state lives in ?tab= so it survives
// refresh and is shareable. Reviews tab only renders with a profile. Claims
// are moderated from the centralized /guonopedia/places/claims queue.
const DetailTabs = ({
  active,
  placeId,
  hasProfile,
}: {
  active: DetailTab;
  placeId: string;
  hasProfile: boolean;
}) => {
  const router = useRouter();
  const origin = useOrigin();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const tabs: { value: DetailTab; label: string; disabled?: boolean }[] = [
    { value: "overview", label: t("places.detail.tabOverview", "Overview") },
    { value: "related", label: t("places.detail.tabRelated", "Related") },
    { value: "nearby", label: t("places.detail.tabNearby", "Nearby") },
    { value: "reviews", label: t("places.detail.tabReviews", "Reviews"), disabled: !hasProfile },
  ];

  const goTo = (value: DetailTab) => {
    router.replace(withOrigin(placeTabHref(placeId, value), origin), { scroll: false });
  };

  return (
    <div
      className="flex items-center gap-2 w-full overflow-x-auto custom-scrollbar sticky top-0 z-10 bg-[#18191f]/95 backdrop-blur py-2"
      role="tablist"
      aria-label="Place detail sections"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          role="tab"
          aria-selected={active === tab.value}
          disabled={tab.disabled}
          onClick={() => goTo(tab.value)}
          title={tab.disabled ? t("places.detail.noProfileForTab", "Available when a business profile exists") : undefined}
          className={`rounded px-6 sm:px-10 py-2.5 whitespace-nowrap transition-all duration-300 ease-in-out ${
            active === tab.value
              ? "primary-btn font-medium"
              : "border border-gray-txt-100 hover:border-gray-txt-50 hover:font-medium"
          } ${tab.disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default DetailTabs;

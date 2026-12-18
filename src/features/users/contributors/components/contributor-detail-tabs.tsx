"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

export type ContributorDetailTab = "profile" | "scopes";

type ContributorDetailTabsProps = {
  activeTab: ContributorDetailTab;
  scopeCount: number;
  onChange: (tab: ContributorDetailTab) => void;
};

const ContributorDetailTabs = ({
  activeTab,
  scopeCount,
  onChange,
}: ContributorDetailTabsProps) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const tabs: { value: ContributorDetailTab; label: string }[] = [
    { value: "profile", label: t("sidebar.profile", "Profile") },
    {
      value: "scopes",
      label: `${t("common.scopes", "Scopes")}${scopeCount > 0 ? ` (${scopeCount})` : ""}`,
    },
  ];

  return (
    <div className="my-5 flex w-full items-stretch gap-2 md:w-1/2 md:gap-3">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`${
            activeTab === tab.value
              ? "primary-btn font-medium"
              : "border border-gray-txt-100 hover:border-gray-txt-50 hover:font-medium transition-all duration-300 ease-in-out"
          } min-w-0 flex-1 rounded px-3 py-2.5 text-sm sm:px-6 sm:text-base md:px-10 md:py-3`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default ContributorDetailTabs;

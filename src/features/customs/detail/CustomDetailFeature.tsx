"use client";

import React, { useState } from "react";
import { GoBackButton, StatusCard } from "@/features/shared";
import { usePermissions } from "@/hooks/usePermissions";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomDetail, CustomModerationResult } from "../model/types";
import {
  CUSTOMS_LIST_PATH,
  CUSTOM_PERMISSIONS,
  customCategoryOption,
} from "../model/constants";
import { formatDateTime } from "../model/format";
import { useSectionEditor } from "../hooks/useSectionEditor";
import CustomActions from "./CustomActions";
import CustomOverview from "./CustomOverview";
import CustomSections from "./CustomSections";

type DetailTab = "overview" | "sections";

/**
 * Client shell for a single custom.
 *
 * The detail is fetched exactly once by the server page and then kept in local
 * state: tab switches and approve/reject results never trigger another GET,
 * because every GET /customs/{id} increments viewCount.
 */
const CustomDetailFeature = ({
  initial,
  initialTab = "overview",
  submittedByName,
  approvedByName,
}: {
  initial: CustomDetail;
  initialTab?: DetailTab;
  submittedByName?: string | null;
  approvedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, currentUser } = usePermissions();
  const [data, setData] = useState<CustomDetail>(initial);
  const [approvedName, setApprovedName] = useState<string | null>(
    approvedByName ?? null,
  );
  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
  const sectionEditor = useSectionEditor(initial.id, initial.sections ?? []);
  const canManageSections = hasPermission(CUSTOM_PERMISSIONS.edit);

  const categoryOption = customCategoryOption(data.category);
  const categoryLabel =
    categoryOption && categoryOption.value
      ? t(categoryOption.labelKey, categoryOption.label)
      : t("customs.detail.notSpecified", "Not specified");

  const handleUpdated = (result: CustomModerationResult) => {
    // Approve/reject responses omit `sections`; keep the ones we already have.
    setData((current) => ({
      ...current,
      ...result,
      sections: current.sections,
    }));

    if (result.approvedBy && result.approvedBy === currentUser?.id) {
      setApprovedName(
        [currentUser.firstName, currentUser.lastName]
          .filter(Boolean)
          .join(" ")
          .trim() ||
          currentUser.username ||
          result.approvedBy,
      );
    }
  };

  const tabs: { value: DetailTab; label: string }[] = [
    { value: "overview", label: t("customs.detail.tabOverview", "Overview") },
    {
      value: "sections",
      label: t("customs.detail.tabSections", "Sections"),
    },
  ];

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton fallbackHref={CUSTOMS_LIST_PATH} />

      <div className="dark-box px-4 w-full space-y-6 pb-20">
        <div className="flex max-md:flex-col md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-gray-400">
              {categoryLabel}
              {data.subCategory ? ` · ${data.subCategory}` : ""}
            </p>
            <h1 className="text-2xl font-medium">{data.title}</h1>
            {data.localTitle && (
              <p className="text-sm text-gray-300">{data.localTitle}</p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <StatusCard status={data.status} />
            </div>
          </div>

          <CustomActions data={data} onUpdated={handleUpdated} />
        </div>

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-3">
            <p className="text-red-400">
              {t("customs.detail.rejectionHeading", "Reason For Rejection")}
            </p>
            <p className="font-normal">{data.rejectionReason}</p>
          </div>
        )}

        {/* The backend leaves approvedBy/approvedAt populated after a reject,
            so only render approval metadata while the record is approved. */}
        {data.status === "approved" && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-2">
            <h2 className="font-medium">
              {t("customs.detail.approvalHeading", "Approval")}
            </h2>
            <p className="text-sm text-gray-300 break-all">
              {t("customs.detail.approvedBy", "Approved by")}:{" "}
              {approvedName || data.approvedBy || "—"}
            </p>
            <p className="text-sm text-gray-300">
              {t("customs.detail.approvedAt", "Approved on")}:{" "}
              {formatDateTime(data.approvedAt)}
            </p>
          </div>
        )}

        <div
          className="flex items-center gap-2 w-full overflow-x-auto custom-scrollbar"
          role="tablist"
          aria-label={t("customs.detail.tabsLabel", "Custom detail sections")}
        >
          {tabs.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={activeTab === tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`rounded px-6 sm:px-10 py-2.5 whitespace-nowrap transition-all duration-300 ease-in-out ${
                activeTab === tab.value
                  ? "primary-btn font-medium"
                  : "border border-gray-txt-100 hover:border-gray-txt-50 hover:font-medium"
              } cursor-pointer`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <CustomOverview data={data} submittedByName={submittedByName} />
        )}
        {activeTab === "sections" && (
          <CustomSections editor={sectionEditor} canEdit={canManageSections} />
        )}
      </div>
    </div>
  );
};

export default CustomDetailFeature;

"use client";

import React, { useCallback, useState } from "react";
import { toast } from "sonner";
import { GoBackButton } from "@/features/shared";
import { usePermissions } from "@/hooks/usePermissions";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleDetail } from "../model/types";
import {
  FOLKTALES_LIST_PATH,
  FOLKTALE_PERMISSIONS,
} from "../model/constants";
import { fetchFolktaleDetail } from "../api/folktales";
import { getFolktalesErrorMessage } from "../api/errors";
import { useFolktaleSections } from "../hooks/useFolktaleSections";
import FolktaleStatusBadge from "../components/FolktaleStatusBadge";
import FolktaleActions from "./FolktaleActions";
import FolktaleOverview from "./FolktaleOverview";
import FolktaleStoryTab from "./FolktaleStoryTab";
import IllustrationsTab from "./IllustrationsTab";
import CharactersTab from "./CharactersTab";
import GlossaryTab from "./GlossaryTab";

type DetailTab =
  | "overview"
  | "story"
  | "illustrations"
  | "characters"
  | "glossary";

const TAB_VALUES: DetailTab[] = [
  "overview",
  "story",
  "illustrations",
  "characters",
  "glossary",
];

function toDetailTab(value: string | undefined): DetailTab {
  return TAB_VALUES.find((tab) => tab === value) ?? "overview";
}

/**
 * Client shell for a single folktale.
 *
 * `GET /folktales/admin/{id}` does not increment viewCount, so the page
 * re-fetches after every mutation instead of trying to merge partial child
 * responses. That keeps ordering, IDs and timestamps authoritative.
 */
const FolktaleDetailFeature = ({
  initial,
  initialTab = "overview",
  submittedByName,
  approvedByName,
  rejectedByName,
}: {
  initial: FolktaleDetail;
  initialTab?: string;
  submittedByName?: string | null;
  approvedByName?: string | null;
  rejectedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, currentUser } = usePermissions();
  const [data, setData] = useState<FolktaleDetail>(initial);
  const [approvedName, setApprovedName] = useState<string | null>(
    approvedByName ?? null,
  );
  const [rejectedName, setRejectedName] = useState<string | null>(
    rejectedByName ?? null,
  );
  const [activeTab, setActiveTab] = useState<DetailTab>(toDetailTab(initialTab));

  const currentUserName = [currentUser?.firstName, currentUser?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const refresh = useCallback(async () => {
    try {
      const next = await fetchFolktaleDetail(
        tokenStorage.getAccessToken(),
        initial.id,
      );
      setData(next);
      if (next.approvedById && next.approvedById === currentUser?.id) {
        setApprovedName(
          currentUserName || currentUser?.username || next.approvedById,
        );
      }
      if (next.rejectedById && next.rejectedById === currentUser?.id) {
        setRejectedName(
          currentUserName || currentUser?.username || next.rejectedById,
        );
      }
    } catch (error) {
      toast.error(
        getFolktalesErrorMessage(
          error,
          t("folktales.detail.refreshFailed", "Failed to refresh folktale"),
        ),
      );
      throw error;
    }
  }, [
    currentUser?.id,
    currentUser?.username,
    currentUserName,
    initial.id,
    t,
  ]);

  const controller = useFolktaleSections(initial.id, refresh);
  const canManageContent = hasPermission(FOLKTALE_PERMISSIONS.edit);

  const tabs: { value: DetailTab; label: string }[] = [
    { value: "overview", label: t("folktales.detail.tabOverview", "Overview") },
    { value: "story", label: t("folktales.detail.tabStory", "Story") },
    {
      value: "illustrations",
      label: t("folktales.detail.tabIllustrations", "Illustrations"),
    },
    {
      value: "characters",
      label: t("folktales.detail.tabCharacters", "Characters"),
    },
    { value: "glossary", label: t("folktales.detail.tabGlossary", "Glossary") },
  ];

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8 text-white">
      <GoBackButton fallbackHref={FOLKTALES_LIST_PATH} />

      <div className="dark-box px-4 w-full space-y-6 pb-20">
        <div className="flex max-md:flex-col md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-gray-400">
              {t("folktales.detail.folktaleLabel", "Folktale")}
              {data.region ? ` · ${data.region}` : ""}
            </p>
            <h1 className="text-2xl font-medium">{data.title}</h1>
            {data.localTitle && (
              <p className="text-sm text-gray-300">{data.localTitle}</p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <FolktaleStatusBadge status={data.status} />
            </div>
          </div>

          <FolktaleActions data={data} onRefresh={refresh} />
        </div>

        {data.status === "rejected" && data.rejectionReason && (
          <div className="flex flex-col md:px-8 px-4 py-6 bg-gray-txt-100 rounded-md w-full gap-3">
            <p className="text-red-400">
              {t("folktales.detail.rejectionHeading", "Reason for rejection")}
            </p>
            <p className="font-normal whitespace-pre-wrap">{data.rejectionReason}</p>
          </div>
        )}

        <div
          className="flex items-center gap-2 w-full overflow-x-auto custom-scrollbar"
          role="tablist"
          aria-label={t("folktales.detail.tabsLabel", "Folktale detail sections")}
        >
          {tabs.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={activeTab === tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`rounded px-6 sm:px-8 py-2.5 whitespace-nowrap transition-all duration-300 ease-in-out cursor-pointer ${
                activeTab === tab.value
                  ? "primary-btn font-medium"
                  : "border border-gray-txt-100 hover:border-gray-txt-50 hover:font-medium"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <FolktaleOverview
            data={data}
            submittedByName={submittedByName}
            approvedByName={approvedName}
            rejectedByName={rejectedName}
          />
        )}
        {activeTab === "story" && <FolktaleStoryTab data={data} />}
        {activeTab === "illustrations" && (
          <IllustrationsTab
            data={data}
            controller={controller}
            canEdit={canManageContent}
          />
        )}
        {activeTab === "characters" && (
          <CharactersTab
            data={data}
            controller={controller}
            canEdit={canManageContent}
          />
        )}
        {activeTab === "glossary" && (
          <GlossaryTab
            data={data}
            controller={controller}
            canEdit={canManageContent}
          />
        )}
      </div>
    </div>
  );
};

export default FolktaleDetailFeature;

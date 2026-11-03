"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CommunityFlag } from "../model/types";
import {
  contentPreview,
  displayName,
  formatDateTime,
  interpolate,
  isHttpUrl,
} from "../model/format";
import CommunityAvatar from "./CommunityAvatar";
import {
  FlagPriorityBadge,
  FlagReasonBadge,
  FlagStatusBadge,
} from "./FlagBadges";

const CommunityMobileCards = ({
  items,
  onReview,
}: {
  items: CommunityFlag[];
  onReview: (flag: CommunityFlag) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="divide-y divide-white/5 lg:hidden">
      {items.map((item) => {
        const rawTitle = item.targetPost?.title?.trim() ?? "";
        const postTitle = isHttpUrl(rawTitle)
          ? t("community.activity.linkPost", "Link post")
          : rawTitle || t("community.table.untitledPost", "Untitled post");
        const authorName =
          displayName(item.targetPost?.author) ||
          t("community.drawer.unknownUser", "Unknown user");
        const reporterName =
          displayName(item.reporter) ||
          t("community.drawer.unknownUser", "Unknown user");
        const preview = contentPreview(item.targetPost?.content, 220);
        const openLabel = interpolate(
          t("community.table.openReview", "Open review panel for {title}"),
          { title: postTitle },
        );

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onReview(item)}
            aria-label={openLabel}
            className="flex w-full flex-col gap-3 p-4 text-left transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.04] focus-visible:outline-none"
          >
            <div className="flex min-w-0 items-start gap-3">
              <CommunityAvatar
                name={authorName}
                src={item.targetPost?.author?.profilePictureUrl}
                className="mt-0.5 h-10 w-10"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white" title={rawTitle || undefined}>
                  {postTitle}
                </p>
                <p className="truncate text-xs text-gray-400">{authorName}</p>
              </div>
              <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
            </div>

            {preview && (
              <p className="line-clamp-2 text-xs leading-relaxed text-gray-500">
                {preview}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <FlagReasonBadge reason={item.reason} />
              <FlagStatusBadge status={item.status} />
              <FlagPriorityBadge priority={item.priority} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-gray-500">
              <span>{formatDateTime(item.createdAt)}</span>
              <span className="truncate">
                {t("community.table.reporter", "Reporter")}: {reporterName}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default CommunityMobileCards;

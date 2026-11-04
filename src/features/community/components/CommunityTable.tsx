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

const CommunityTable = ({
  items,
  onReview,
}: {
  items: CommunityFlag[];
  onReview: (flag: CommunityFlag) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="hidden lg:block">
      <table className="w-full min-w-[900px] border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 bg-[#1E1E1E]">
          <tr className="border-b border-white/5 bg-white/[0.015] text-[11px] uppercase tracking-[0.08em] text-gray-500">
            <th scope="col" className="px-5 py-3 font-medium">
              {t("community.table.postedBy", "Posted by")}
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              {t("community.table.post", "Post")}
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              {t("common.reason", "Reason")}
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              {t("community.priorityLabel", "Priority")}
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              {t("common.status", "Status")}
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              {t("community.table.reported", "Reported")}
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium xl:table-cell">
              {t("community.table.reporter", "Reporter")}
            </th>
            <th scope="col" className="w-10 px-3 py-3">
              <span className="sr-only">{t("common.actions", "Actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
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
            const preview =
              contentPreview(item.targetPost?.content, 120) ||
              t("community.table.noContentPreview", "No content preview available");
            const openLabel = interpolate(
              t(
                "community.table.openReview",
                "Open review panel for {title}",
              ),
              { title: postTitle },
            );

            return (
              <tr
                key={item.id}
                role="button"
                tabIndex={0}
                aria-label={openLabel}
                onClick={() => onReview(item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onReview(item);
                  }
                }}
                className="cursor-pointer border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03] focus-visible:bg-white/[0.04] focus-visible:outline-none"
              >
                <td className="max-w-[220px] px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <CommunityAvatar
                      name={authorName}
                      src={item.targetPost?.author?.profilePictureUrl}
                      className="h-9 w-9"
                    />
                    <span className="truncate font-medium text-white" title={authorName}>
                      {authorName}
                    </span>
                  </div>
                </td>
                <td className="max-w-[360px] px-4 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white" title={rawTitle || undefined}>
                      {postTitle}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                      {preview}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <FlagReasonBadge reason={item.reason} />
                </td>
                <td className="px-4 py-4">
                  <FlagPriorityBadge priority={item.priority} />
                </td>
                <td className="px-4 py-4">
                  <FlagStatusBadge status={item.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-gray-400">
                  {formatDateTime(item.createdAt)}
                </td>
                <td className="hidden px-4 py-4 xl:table-cell">
                  <div className="flex min-w-0 items-center gap-2">
                    <CommunityAvatar
                      name={reporterName}
                      src={item.reporter?.profilePictureUrl}
                      className="h-7 w-7"
                    />
                    <span className="truncate text-xs text-gray-300">
                      {reporterName}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-4 text-gray-500">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CommunityTable;

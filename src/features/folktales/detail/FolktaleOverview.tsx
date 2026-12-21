"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleDetail } from "../model/types";
import { folktaleTypeOption } from "../model/constants";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatReadingTime,
} from "../model/format";
import { resolveCoverImageUrl } from "./coverImage";

function actorDisplayName(
  name: string | null | undefined,
  id: string | null | undefined,
): string {
  const resolvedName = name?.trim();
  if (resolvedName) return resolvedName;
  const rawId = id?.trim();
  return rawId || "—";
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 sm:w-44 shrink-0">{label}</span>
      <span className="text-sm text-gray-100 break-words">{value}</span>
    </div>
  );
}

const FolktaleOverview = ({
  data,
  submittedByName,
  approvedByName,
  rejectedByName,
}: {
  data: FolktaleDetail;
  submittedByName?: string | null;
  approvedByName?: string | null;
  rejectedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const typeOption = folktaleTypeOption(data.type);
  const typeLabel =
    typeOption && typeOption.value
      ? t(typeOption.labelKey ?? typeOption.value, typeOption.label)
      : t("folktales.detail.notSpecified", "Not specified");
  const coverImageUrl = resolveCoverImageUrl(data.coverImage);

  return (
    <div className="grid md:grid-cols-5 grid-cols-1 gap-6">
      <div className="flex flex-col gap-6 md:col-span-3">
        <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
          <p className="whitespace-pre-wrap">
            {data.summary || t("folktales.detail.notSpecified", "Not specified")}
          </p>
          {data.moral && (
            <div className="border-t border-white/10 pt-3">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                {t("folktales.detail.moral", "Moral or lesson")}
              </p>
              <p className="text-sm text-gray-200 whitespace-pre-wrap">{data.moral}</p>
            </div>
          )}
          {(data.tags ?? []).length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {(data.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 rounded-full text-xs border border-white/15"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col md:px-8 px-4 py-6 gap-1 bg-gray-txt-100 rounded-md w-full">
          <Row label={t("folktales.detail.type", "Type")} value={typeLabel} />
          <Row label={t("folktales.detail.region", "Region")} value={data.region || "—"} />
          <Row
            label={t("folktales.detail.localTitle", "Local title")}
            value={data.localTitle || "—"}
          />
          <Row
            label={t("folktales.detail.collectedYear", "Year collected")}
            value={data.collectedYear || "—"}
          />
          <Row
            label={t("folktales.detail.sourceNote", "Source note")}
            value={data.sourceNote || "—"}
          />
          <Row
            label={t("folktales.detail.readingTime", "Reading time")}
            value={formatReadingTime(data.readingTimeMinutes)}
          />
          <Row
            label={t("folktales.detail.rowVersion", "Record version")}
            value={formatNumber(data.rowVersion)}
          />
        </div>

        <div className="flex flex-col md:px-8 px-4 py-6 gap-1 bg-gray-txt-100 rounded-md w-full">
          <h2 className="font-medium mb-2">
            {t("folktales.detail.credits", "Credits & provenance")}
          </h2>
          <Row
            label={t("folktales.detail.storyteller", "Storyteller")}
            value={data.storytellerName || "—"}
          />
          <Row
            label={t("folktales.detail.storytellerBio", "About the storyteller")}
            value={data.storytellerBio || "—"}
          />
          <Row
            label={t("folktales.detail.narrator", "Narrator")}
            value={data.narratorName || "—"}
          />
          <Row
            label={t("folktales.detail.narratorBio", "About the narrator")}
            value={data.narratorBio || "—"}
          />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:col-span-2">
        <div className="flex flex-col px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
          <h2 className="font-medium">
            {t("folktales.detail.coverImage", "Cover image")}
          </h2>

          {coverImageUrl ? (
            <a
              href={coverImageUrl}
              target="_blank"
              rel="noreferrer"
              className="block w-full cursor-zoom-in rounded-md bg-secondary-bg/40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImageUrl}
                alt={data.title}
                className="mx-auto w-full max-h-[30rem] rounded-md object-contain"
              />
              <span className="block pt-2 text-xs text-gray-400">
                {t("folktales.detail.openImage", "Click to open the full image")}
              </span>
            </a>
          ) : (
            <p className="text-sm text-gray-400">
              {t("folktales.detail.noMedia", "No cover image attached")}
            </p>
          )}

          {/* Audio is temporarily hidden until upload support ships.
          <div className="border-t border-white/10 pt-3 flex flex-col gap-2">
            <Row
              label={t("folktales.detail.audio", "Audio")}
              value={
                data.audioUrl ? (
                  <a
                    href={data.audioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-foreground-50 underline break-all"
                  >
                    {data.audioUrl}
                  </a>
                ) : (
                  "—"
                )
              }
            />
            <Row
              label={t("folktales.detail.audioDuration", "Audio length")}
              value={formatDuration(data.audioDurationSeconds)}
            />
          </div>
          */}
        </div>

        <div className="bg-secondary-bg p-4 rounded-md text-sm flex flex-col gap-2">
          <Row
            label={t("folktales.detail.submittedBy", "Submitted by")}
            value={actorDisplayName(submittedByName, data.submittedById)}
          />
          {data.status === "approved" && (
            <>
              <Row
                label={t("folktales.detail.approvedBy", "Approved by")}
                value={actorDisplayName(approvedByName, data.approvedById)}
              />
              <Row
                label={t("folktales.detail.approvedAt", "Approved on")}
                value={formatDateTime(data.approvedAt)}
              />
            </>
          )}
          {data.status === "rejected" && (
            <Row
              label={t("folktales.detail.rejectedBy", "Rejected by")}
              value={actorDisplayName(rejectedByName, data.rejectedById)}
            />
          )}
          <Row
            label={t("folktales.detail.views", "Views")}
            value={formatNumber(data.viewCount)}
          />
          {/* Audio plays are hidden while audio is disabled.
          <Row
            label={t("folktales.detail.plays", "Audio plays")}
            value={formatNumber(data.playCount)}
          />
          */}
          <Row
            label={t("folktales.detail.created", "Created")}
            value={formatDate(data.createdAt)}
          />
          <Row
            label={t("folktales.detail.updated", "Last updated")}
            value={formatDateTime(data.updatedAt)}
          />
        </div>
      </div>
    </div>
  );
};

export default FolktaleOverview;

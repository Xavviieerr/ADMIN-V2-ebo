"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomDetail } from "../model/types";
import { customCategoryOption } from "../model/constants";
import { formatDate, formatDateTime } from "../model/format";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 sm:w-44 shrink-0">{label}</span>
      <span className="text-sm text-gray-100 break-words">{value}</span>
    </div>
  );
}

const CustomOverview = ({
  data,
  submittedByName,
}: {
  data: CustomDetail;
  submittedByName?: string | null;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const categoryOption = customCategoryOption(data.category);
  const categoryLabel =
    categoryOption && categoryOption.value
      ? t(categoryOption.labelKey, categoryOption.label)
      : t("customs.detail.notSpecified", "Not specified");

  const yesNo = (value: boolean | null | undefined) => {
    if (value === true) return t("customs.detail.yes", "Yes");
    if (value === false) return t("customs.detail.no", "No");
    return t("customs.detail.notSpecified", "Not specified");
  };

  const hasMedia =
    !!data.coverImage || (data.images ?? []).length > 0 || (data.videoUrls ?? []).length > 0;

  return (
    <div className="grid md:grid-cols-5 grid-cols-1 gap-6">
      <div className="flex flex-col gap-6 md:col-span-3">
        <div className="flex flex-col md:px-8 px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
          <p className="whitespace-pre-wrap">
            {data.shortDescription || t("customs.detail.notSpecified", "Not specified")}
          </p>
          {data.introDescription && (
            <p className="text-sm text-gray-300 whitespace-pre-wrap">
              {data.introDescription}
            </p>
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
          <Row label={t("customs.detail.category", "Category")} value={categoryLabel} />
          <Row
            label={t("customs.detail.subcategory", "Subcategory")}
            value={data.subCategory || "—"}
          />
          <Row label={t("customs.detail.region", "Region")} value={data.region || "—"} />
          <Row label={t("customs.detail.season", "Season")} value={data.season || "—"} />
          <Row label={t("customs.detail.period", "Period")} value={data.period || "—"} />
          <Row
            label={t("customs.detail.historicalOrigin", "Historical origin")}
            value={data.historicalOrigin || "—"}
          />
          <Row
            label={t("customs.detail.stillPracticed", "Still practiced")}
            value={yesNo(data.isStillPracticed)}
          />
          <Row
            label={t("customs.detail.modernAdaptation", "Modern adaptation")}
            value={yesNo(data.modernAdaptation)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:col-span-2">
        <div className="flex flex-col px-4 py-6 gap-3 bg-gray-txt-100 rounded-md w-full">
          <h2 className="font-medium">{t("customs.detail.media", "Media")}</h2>
          {!hasMedia && (
            <p className="text-sm text-gray-400">
              {t("customs.detail.noMedia", "No media attached")}
            </p>
          )}

          {data.coverImage && (
            <a
              href={data.coverImage}
              target="_blank"
              rel="noreferrer"
              className="block w-full cursor-zoom-in rounded-md bg-secondary-bg/40"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.coverImage}
                alt={data.title}
                className="mx-auto w-full max-h-[30rem] rounded-md object-contain"
              />
              <span className="block pt-2 text-xs text-gray-400">
                {t("customs.detail.openImage", "Click to open the full image")}
              </span>
            </a>
          )}

          {(data.images ?? []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {(data.images ?? []).map((url, index) => (
                <a
                  key={`${url}-${index}`}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="h-20 w-20 rounded-md overflow-hidden bg-secondary-bg/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`${data.title} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </a>
              ))}
            </div>
          )}

          {(data.videoUrls ?? []).length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-400">
                {t("customs.detail.videos", "Videos")}
              </p>
              {(data.videoUrls ?? []).map((url) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-foreground-50 underline break-all"
                >
                  {url}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="bg-secondary-bg p-4 rounded-md text-sm flex flex-col gap-2">
          <Row
            label={t("customs.detail.submittedBy", "Submitted by")}
            value={submittedByName || data.submittedById || "—"}
          />
          <Row
            label={t("customs.detail.views", "Views")}
            value={new Intl.NumberFormat("en-GB").format(data.viewCount ?? 0)}
          />
          <Row
            label={t("customs.detail.created", "Created")}
            value={formatDate(data.createdAt)}
          />
          <Row
            label={t("customs.detail.updated", "Last updated")}
            value={formatDateTime(data.updatedAt)}
          />
        </div>
      </div>
    </div>
  );
};

export default CustomOverview;

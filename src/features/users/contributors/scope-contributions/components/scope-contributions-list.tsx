"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { StatusCard } from "@/features/shared";
import { withOrigin } from "@/features/shared/navigation";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ScopeContributionRow } from "../types";

function formatDate(value?: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const ScopeContributionsList = ({
  basePath,
  origin,
  rows,
  hasActiveFilters,
  scopeLabelKey,
  scopeLabelFallback,
}: {
  basePath: string;
  origin?: string;
  rows: ScopeContributionRow[];
  hasActiveFilters: boolean;
  scopeLabelKey: string;
  scopeLabelFallback: string;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const scopeLabel = t(scopeLabelKey, scopeLabelFallback).toLowerCase();
  const emptyTitle = t(
    "common.scopeContributionsEmptyTitle",
    "No {scope} found",
  ).replace("{scope}", scopeLabel);
  const emptyDescription = t(
    "common.scopeContributionsEmptyDesc",
    "This contributor has no {scope} matching your search and filters.",
  ).replace("{scope}", scopeLabel);
  const clearLabel = t(
    "common.clearScopeFilters",
    "Clear {scope} search & filters",
  ).replace("{scope}", scopeLabel);

  const clearAll = () => {
    router.replace(basePath, { scroll: false });
  };

  const openDetail = (href: string) => {
    router.push(withOrigin(href, origin));
  };

  return (
    <>
      <div className="hidden w-full overflow-hidden rounded bg-[#1E1E1E] lg:block">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-white/10 bg-gray-txt-100 text-sm font-medium sm:text-base">
              <tr>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("common.title", "Title")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("common.type", "Type")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("common.date", "Date")}
                </th>
                <th scope="col" className="p-5 text-right font-medium text-white">
                  {t("common.status", "Status")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.length > 0 ? (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => openDetail(row.detailHref)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openDetail(row.detailHref);
                      }
                    }}
                    tabIndex={0}
                    role="link"
                    aria-label={t(
                      "common.viewDetailsFor",
                      "View details for {title}",
                    ).replace("{title}", row.title)}
                    className="cursor-pointer transition-colors hover:bg-[#2a2a2a]/50 hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  >
                    <td className="px-4 py-3 text-xs font-medium text-white xl:px-6 xl:py-4 xl:text-sm">
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="break-words text-white">
                          {row.title || "-"}
                        </span>
                        {row.subtitle ? (
                          <span className="line-clamp-2 break-words text-xs font-normal text-gray-400">
                            {row.subtitle}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-gray-300 xl:px-6 xl:py-4 xl:text-sm">
                      {row.meta || "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-300 xl:px-6 xl:py-4 xl:text-sm">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-medium xl:px-6 xl:py-4 xl:text-sm">
                      <StatusCard status={row.status} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center xl:px-6">
                    <div className="flex flex-col items-center gap-3">
                      <p className="text-sm font-medium text-gray-300">
                        {emptyTitle}
                      </p>
                      <p className="max-w-md text-xs text-gray-400">
                        {emptyDescription}
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            clearAll();
                          }}
                          className="secondary-btn"
                        >
                          {clearLabel}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rows.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#1E1E1E] p-8 text-center lg:hidden">
          <p className="text-sm font-medium text-gray-300">{emptyTitle}</p>
          <p className="max-w-md text-xs text-gray-400">{emptyDescription}</p>
          {hasActiveFilters && (
            <button type="button" onClick={clearAll} className="secondary-btn">
              {clearLabel}
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-4 lg:hidden">
        {rows.map((row) => (
          <Link
            key={row.id}
            href={withOrigin(row.detailHref, origin)}
            className="space-y-3 rounded-lg border border-white/10 bg-[#1E1E1E] p-4 transition-colors hover:bg-[#2a2a2a]/50 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="break-words text-sm font-medium text-white sm:text-base">
                {row.title || "-"}
              </h3>
              {row.subtitle ? (
                <p className="line-clamp-2 break-words text-xs text-gray-400">
                  {row.subtitle}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                {row.meta ? (
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-gray-300">
                    {row.meta}
                  </span>
                ) : null}
                <span className="text-xs text-gray-500">
                  {formatDate(row.createdAt)}
                </span>
              </div>
              <StatusCard status={row.status} />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
};

export default ScopeContributionsList;

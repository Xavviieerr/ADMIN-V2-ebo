"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { ClassApplication } from "../model/types";
import { formatDateTime, classOptionLabel } from "../model/format";
import ClassStatusBadge from "./ClassStatusBadge";

const ClassesMobileCards = ({
  items,
  onSelect,
}: {
  items: ClassApplication[];
  onSelect: (application: ClassApplication) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="flex flex-col gap-4 lg:hidden">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          aria-label={t("classes.list.viewDetails", "View details for {name}").replace(
            "{name}",
            item.fullName,
          )}
          className="w-full space-y-3 rounded-lg border border-white/10 bg-[#1E1E1E] p-4 text-left transition-colors hover:bg-[#2a2a2a]/50 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm font-medium text-white sm:text-base">
                {item.fullName}
              </h3>
              <p className="mt-0.5 break-all text-xs text-gray-400">
                {item.referenceNumber} · {item.email}
              </p>
              {item.basedIn && (
                <p className="mt-1 break-words text-xs text-gray-300 sm:text-sm">
                  {item.basedIn}
                </p>
              )}
            </div>
            <div className="shrink-0">
              <ClassStatusBadge status={item.status} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-gray-400">
            <span>
              {t("classes.fields.whoFor", "Who is this for")}:{" "}
              {classOptionLabel("whoFor", item.whoFor, t)}
            </span>
            <span>{formatDateTime(item.createdAt)}</span>
          </div>
        </button>
      ))}
    </div>
  );
};

export default ClassesMobileCards;

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { CLASSES_LIST_PATH } from "../model/constants";
import type { ClassApplication } from "../model/types";
import { classOptionLabel, formatDateTime } from "../model/format";
import ClassStatusBadge from "./ClassStatusBadge";
import ClassesMobileCards from "./ClassesMobileCards";
import ClassApplicationDetailPanel from "./ClassApplicationDetailPanel";

const ClassesTable = ({
  initialItems,
  hasActiveFilter,
}: {
  initialItems: ClassApplication[];
  hasActiveFilter: boolean;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const [items, setItems] = useState<ClassApplication[]>(initialItems);
  const [selected, setSelected] = useState<ClassApplication | null>(null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const clearFilters = () => {
    router.replace(CLASSES_LIST_PATH, { scroll: false });
  };

  const handleUpdated = (updated: ClassApplication) => {
    setItems((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSelected(null);
  };

  return (
    <>
      <div className="mt-6 hidden overflow-hidden rounded bg-[#1E1E1E] lg:block">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[860px]">
            <thead className="border-b border-white/10 bg-gray-txt-100 text-sm font-medium">
              <tr>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("classes.fields.applicant", "Applicant")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("classes.fields.basedIn", "Based in")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("classes.fields.whoFor", "Who is this for")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("common.status", "Status")}
                </th>
                <th scope="col" className="p-5 text-left font-medium text-white">
                  {t("classes.fields.submittedAt", "Submitted")}
                </th>
                <th scope="col" className="p-5 text-right font-medium text-white">
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {items.length > 0 ? (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelected(item)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelected(item);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={t(
                      "classes.list.viewDetails",
                      "View details for {name}",
                    ).replace("{name}", item.fullName)}
                    className="cursor-pointer transition-colors hover:bg-[#2a2a2a]/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  >
                    <td className="px-4 py-4 text-sm font-medium text-white xl:px-6">
                      <div className="flex flex-col gap-1">
                        <span>{item.fullName}</span>
                        <span className="text-xs font-normal text-gray-400">
                          {item.referenceNumber} · {item.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                      {item.basedIn || "—"}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                      {classOptionLabel("whoFor", item.whoFor, t)}
                    </td>
                    <td className="px-4 py-4 text-sm xl:px-6">
                      <ClassStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300 xl:px-6">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-4 text-right xl:px-6">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(item);
                        }}
                        className="secondary-btn !px-4 !py-2"
                      >
                        {t("common.view", "View")}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-gray-300 xl:px-6"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <p>
                        {hasActiveFilter
                          ? t(
                              "classes.list.emptyFiltered",
                              "No class applications match this filter",
                            )
                          : t("classes.list.empty", "No class applications yet")}
                      </p>
                      {hasActiveFilter && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            clearFilters();
                          }}
                          className="secondary-btn"
                        >
                          {t("common.clearFilters", "Clear search & filters")}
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

      {items.length === 0 && (
        <div className="mt-6 flex flex-col items-center gap-3 text-center lg:hidden">
          <p className="text-sm text-gray-300">
            {hasActiveFilter
              ? t(
                  "classes.list.emptyFiltered",
                  "No class applications match this filter",
                )
              : t("classes.list.empty", "No class applications yet")}
          </p>
          {hasActiveFilter && (
            <button type="button" onClick={clearFilters} className="secondary-btn">
              {t("common.clearFilters", "Clear search & filters")}
            </button>
          )}
        </div>
      )}

      <div className="mt-6">
        <ClassesMobileCards items={items} onSelect={setSelected} />
      </div>

      {selected && (
        <ClassApplicationDetailPanel
          application={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </>
  );
};

export default ClassesTable;

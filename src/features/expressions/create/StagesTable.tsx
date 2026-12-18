"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronRight, Trash2, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { useCreateExpressionDraft } from "./context";
import {
  EXPRESSION_CONTENT_STAGES,
  expressionStageHref,
} from "./stage-nav";
import {
  stageHintKey,
  stageLabel,
  stageRowHintKey,
} from "./stage-meta";
import {
  overviewContinueStage,
  stageState,
  stageStateLabelKey,
  STAGE_STATE_LABELS,
  type StageState,
} from "./stage-status";

const STATUS_STYLES: Record<StageState, string> = {
  complete: "text-base-green",
  inProgress: "text-yellow-500",
  notStarted: "text-gray-400",
};

export default function StagesTable() {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const {
    values,
    hydrated,
    restoredDraft,
    clearDraft,
  } = useCreateExpressionDraft();
  const [confirmingClear, setConfirmingClear] = useState(false);

  if (!hydrated) {
    return (
      <div className="dark-box w-full py-10 text-center text-sm text-gray-400">
        {t("common.loading", "Loading...")}
      </div>
    );
  }

  const continueStage = overviewContinueStage(values);
  const continueHref = expressionStageHref(continueStage);

  const handleClear = () => {
    clearDraft();
    setConfirmingClear(false);
    toast.success(t("expressions.stages.cleared", "Draft cleared"));
  };

  return (
    <div className="dark-box w-full">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-medium text-white">
            {t(
              "expressions.stages.overview",
              "Review expression information",
            )}
          </h1>
          <p className="text-sm text-gray-400">
            {t(
              "expressions.stages.overviewHint",
              "Work through each section, then preview the expression before creating it.",
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 max-md:w-full max-md:flex-col">
          {confirmingClear ? (
            <div className="flex items-center gap-2 max-md:w-full">
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="secondary-btn !py-2 !text-sm max-md:flex-1"
              >
                {t("common.cancel", "Cancel")}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="secondary-btn !py-2 !text-sm text-red-300 max-md:flex-1"
              >
                {t("expressions.stages.clear", "Clear draft")}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="secondary-btn flex items-center gap-2 !py-2 !text-sm max-md:w-full max-md:justify-center"
            >
              <Trash2 className="h-4 w-4" />
              {t("expressions.stages.clear", "Clear draft")}
            </button>
          )}
          <Link
            href={continueHref}
            scroll={false}
            className="primary-btn flex items-center justify-center gap-2 max-md:w-full"
          >
            {continueStage === "preview"
              ? t("expressions.stages.previewButton", "Preview")
              : t("expressions.stages.continue", "Continue")}
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {confirmingClear && (
        <p className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {t(
            "expressions.stages.clearBody",
            "Everything you have typed in this wizard will be removed, including themes, translations, words and examples. This cannot be undone.",
          )}
        </p>
      )}

      {restoredDraft && (
        <p className="mt-4 flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-300">
          <CheckCircle2 className="h-4 w-4 text-base-green" />
          {t("expressions.stages.draftRestored", "Restored your saved draft")}
        </p>
      )}

      <div className="mt-8 flex w-full min-w-0 max-w-full flex-col rounded-md bg-gray-txt-100 p-3">
        <div className="max-w-full overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[560px]">
            <thead className="border-b border-white/10 text-sm font-medium sm:text-base">
              <tr>
                <th
                  scope="col"
                  className="rounded-l-md p-4 text-left font-medium text-white md:p-5"
                >
                  {t("common.items", "Items")}
                </th>
                <th
                  scope="col"
                  className="p-4 text-left font-medium text-white md:p-5"
                >
                  {t("common.status", "Status")}
                </th>
                <th
                  scope="col"
                  className="rounded-r-md p-4 text-center font-medium text-white md:p-5"
                >
                  {t("common.actions", "Actions")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {EXPRESSION_CONTENT_STAGES.map((item) => {
                const state = stageState(item, values);
                const href = expressionStageHref(item);
                const openStage = () => router.push(href);

                return (
                  <tr
                    key={item}
                    onClick={openStage}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openStage();
                      }
                    }}
                    tabIndex={0}
                    className="cursor-pointer transition-colors hover:bg-[#2a2a2a]/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                  >
                    <td className="p-4 text-sm font-medium text-white md:p-6">
                      <div className="flex min-w-0 flex-col gap-1">
                        <span>{stageLabel(t, item)}</span>
                        <span className="text-xs font-normal text-gray-400">
                          {t(
                            stageRowHintKey(item),
                            t(stageHintKey(item), ""),
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-medium md:p-6">
                      <span className={STATUS_STYLES[state]}>
                        {t(stageStateLabelKey(state), STAGE_STATE_LABELS[state])}
                      </span>
                    </td>
                    <td className="p-4 text-center text-sm md:p-6">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-300 underline transition-colors hover:text-white">
                        {t("expressions.stages.editDetails", "Edit details")}
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

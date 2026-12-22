"use client";

import React from "react";
import { ArrowRight, Loader } from "lucide-react";
import ClearDraftControl from "./clear-draft-control";
import type { WizardClearDraftConfig } from "./types";

export default function WizardFooter({
  onBack,
  backLabel,
  backDisabled = false,
  clearDraft,
  actionsDisabled = false,
  onSkip,
  skipLabel,
  skipDisabled = false,
  primaryLabel,
  onPrimary,
  primaryBusy = false,
  primaryDisabled = false,
  saveStatus,
}: {
  onBack?: () => void;
  backLabel: string;
  backDisabled?: boolean;
  clearDraft?: WizardClearDraftConfig;
  actionsDisabled?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
  skipDisabled?: boolean;
  primaryLabel: string;
  onPrimary: () => void;
  primaryBusy?: boolean;
  primaryDisabled?: boolean;
  saveStatus?: React.ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-20 -mx-1 mt-2 border-t border-white/10 bg-[#18191f]/95 px-1 pb-2 pt-4 backdrop-blur supports-[backdrop-filter]:bg-[#18191f]/80">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 max-sm:flex-col max-sm:w-full">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                disabled={backDisabled}
                className="secondary-btn !py-2 !text-sm max-md:flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {backLabel}
              </button>
            )}
            {clearDraft && (
              <ClearDraftControl
                config={clearDraft}
                disabled={actionsDisabled}
              />
            )}
          </div>
          {saveStatus && (
            <div className="text-xs text-gray-500 max-sm:text-center">
              {saveStatus}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 max-md:w-full sm:flex-row sm:items-center">
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              disabled={actionsDisabled || skipDisabled}
              className="secondary-btn !py-2 !text-sm max-md:w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {skipLabel ?? "Skip"}
            </button>
          )}
          <button
            type="button"
            onClick={onPrimary}
            disabled={primaryBusy || primaryDisabled}
            className="primary-btn flex min-w-[160px] items-center justify-center gap-2 max-md:w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {primaryBusy ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

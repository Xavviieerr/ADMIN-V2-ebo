"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import DraftRecoveryPanel, { type DraftRecoveryProps } from "./draft-recovery";
import WizardBanner from "./wizard-banner";
import WizardFooter from "./wizard-footer";
import WizardStepNav from "./wizard-step-nav";
import type {
  WizardBannerContent,
  WizardClearDraftConfig,
  WizardStep,
} from "./types";

export type CreateWizardProps<TStage extends string> = {
  steps: WizardStep<TStage>[];
  activeStage: TStage;
  stepHref: (stage: TStage) => string;
  navLabel: string;
  banner?: WizardBannerContent;
  heading: string;
  optional?: boolean;
  hint?: string;
  errorMessage?: string | null;
  onDismissError?: () => void;
  recovery?: DraftRecoveryProps;
  clearDraft?: WizardClearDraftConfig;
  onBack?: () => void;
  backLabel: string;
  onSkip?: () => void;
  skipLabel?: string;
  onPrimary: () => void;
  primaryLabel: string;
  primaryBusy?: boolean;
  primaryDisabled?: boolean;
  hydrated?: boolean;
  saveStatus?: React.ReactNode;
  children: React.ReactNode;
};

export default function CreateWizard<TStage extends string>({
  steps,
  activeStage,
  stepHref,
  navLabel,
  banner,
  heading,
  optional = false,
  hint,
  errorMessage,
  onDismissError,
  recovery,
  clearDraft,
  onBack,
  backLabel,
  onSkip,
  skipLabel,
  onPrimary,
  primaryLabel,
  primaryBusy = false,
  primaryDisabled = false,
  hydrated = true,
  saveStatus,
  children,
}: CreateWizardProps<TStage>) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="min-h-full w-full max-w-full min-w-0 bg-[#18191f] p-3 pb-6 font-plus-sans text-white sm:p-4 md:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1440px] min-w-0 flex-col gap-4">
        {banner && <WizardBanner banner={banner} />}

        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
          <aside className="min-w-0 lg:sticky lg:top-4 lg:w-64 lg:shrink-0">
            <WizardStepNav
              steps={steps}
              activeStage={activeStage}
              stepHref={stepHref}
              ariaLabel={navLabel}
              hydrated={hydrated}
            />
          </aside>

          <section className="flex min-w-0 flex-1 flex-col gap-4">
            <header className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-xl font-semibold text-white md:text-2xl">
                  {heading}
                </h1>
                {optional && (
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-xs font-medium text-gray-300">
                    {t("common.wizard.optional", "Optional")}
                  </span>
                )}
              </div>
              {hint && (
                <p className="mt-1 break-words text-sm text-gray-400">{hint}</p>
              )}
            </header>

            {recovery && <DraftRecoveryPanel {...recovery} />}

            {errorMessage && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
              >
                <span className="break-words">{errorMessage}</span>
                {onDismissError && (
                  <button
                    type="button"
                    onClick={onDismissError}
                    className="text-xs underline hover:text-white"
                  >
                    {t("common.wizard.dismiss", "Dismiss")}
                  </button>
                )}
              </div>
            )}

            <div className="min-w-0">
              {hydrated ? (
                children
              ) : (
                <div className="dark-box w-full py-10 text-center text-sm text-gray-400">
                  {t("common.wizard.loading", "Loading form...")}
                </div>
              )}
            </div>

            <WizardFooter
              onBack={onBack}
              backLabel={backLabel}
              clearDraft={clearDraft}
              actionsDisabled={!hydrated || primaryBusy}
              onSkip={onSkip}
              skipLabel={skipLabel}
              skipDisabled={primaryDisabled}
              primaryLabel={primaryLabel}
              onPrimary={onPrimary}
              primaryBusy={primaryBusy}
              primaryDisabled={primaryDisabled || !hydrated}
              saveStatus={saveStatus}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

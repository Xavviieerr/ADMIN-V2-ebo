"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import ClearDraftButton from "./clear-draft-button";
import type { StageState } from "./stage-status";

export type RailStep = {
  value: string;
  label: string;
  state: StageState;
};

// Guided rail: the overview table folded into a persistent step indicator.
// Steps are deep-linkable (?stage=) and freely navigable — Done validates,
// the rail never blocks.
const WizardRail = ({
  stage,
  steps,
}: {
  stage: string;
  steps: RailStep[];
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const go = (value: string) => {
    router.push(value ? `/guonopedia/places/add?stage=${value}` : "/guonopedia/places/add");
  };

  const currentIndex = Math.max(
    0,
    steps.findIndex((s) => s.value === stage || (stage === "preview" && s.value === "")),
  );

  const dot = (state: StageState) =>
    state === "complete"
      ? "bg-base-green"
      : state === "inProgress"
        ? "bg-yellow-500"
        : "bg-gray-600";

  return (
    <aside aria-label={t("places.stages.overview", "Review Place Information")}>
      {/* Desktop rail */}
      <div className="hidden lg:flex dark-box w-72 shrink-0 flex-col gap-2 lg:sticky lg:top-4">
        {steps.map((step, i) => {
          const active = i === currentIndex;
          return (
            <button
              key={step.value || "overview"}
              type="button"
              onClick={() => go(step.value)}
              aria-current={active ? "step" : undefined}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors focus-visible:outline-2 ${
                active ? "bg-secondary-bg" : "hover:bg-secondary-bg/60"
              }`}
            >
              <span className="flex flex-col items-center">
                <span className={`h-3 w-3 rounded-full ${dot(step.state)}`} aria-hidden="true" />
                {i < steps.length - 1 && <span className="w-px flex-1 bg-white/10" aria-hidden="true" />}
              </span>
              <span className="flex flex-col">
                <span className={`text-sm ${active ? "text-white font-medium" : "text-gray-300"}`}>
                  {i + 1}. {step.label}
                </span>
              </span>
            </button>
          );
        })}
        <div className="mt-2 border-t border-white/10 pt-4">
          <ClearDraftButton className="secondary-btn w-full" />
        </div>
      </div>

      {/* Mobile progress bar */}
      <div className="lg:hidden dark-box w-full">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-300">
            Step {currentIndex + 1} of {steps.length}: {steps[currentIndex]?.label}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((s) => (
              <span key={s.value || "overview"} className={`h-2 w-6 rounded-full ${dot(s.state)}`} />
            ))}
          </div>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto custom-scrollbar pb-1" role="list">
          {steps.map((s, i) => (
            <button
              key={s.value || "overview"}
              type="button"
              role="listitem"
              onClick={() => go(s.value)}
              aria-current={i === currentIndex ? "step" : undefined}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-xs shrink-0 ${
                i === currentIndex
                  ? "border-foreground text-white"
                  : "border-white/10 text-gray-300"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default WizardRail;

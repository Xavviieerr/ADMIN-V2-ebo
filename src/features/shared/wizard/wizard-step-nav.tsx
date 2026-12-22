"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, Check, Lock } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { WizardStep, WizardStepState } from "./types";

const STEP_STATE_LABEL_KEYS: Record<WizardStepState, string> = {
  notStarted: "common.wizard.stepStateNotStarted",
  inProgress: "common.wizard.stepStateInProgress",
  complete: "common.wizard.stepStateComplete",
  error: "common.wizard.stepStateError",
};

const STEP_STATE_FALLBACKS: Record<WizardStepState, string> = {
  notStarted: "Not started",
  inProgress: "In progress",
  complete: "Completed",
  error: "Has errors",
};

function StepIndicator({
  state,
  active,
  locked = false,
}: {
  state: WizardStepState;
  active: boolean;
  locked?: boolean;
}) {
  if (locked) {
    return (
      <Lock
        aria-hidden="true"
        className="h-3 w-3 shrink-0 text-gray-400"
      />
    );
  }
  if (state === "error") {
    return (
      <AlertCircle
        aria-hidden="true"
        className={`h-3.5 w-3.5 shrink-0 ${
          active ? "text-red-300" : "text-red-400"
        }`}
      />
    );
  }
  if (state === "complete") {
    return (
      <Check
        aria-hidden="true"
        className={`h-3.5 w-3.5 shrink-0 ${
          active ? "text-primary-bg" : "text-base-green"
        }`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`h-2 w-2 shrink-0 rounded-full ${
        state === "inProgress"
          ? "bg-yellow-400"
          : active
            ? "bg-primary-bg"
            : "bg-gray-600"
      }`}
    />
  );
}

function IssueBadge({ count, active }: { count: number; active: boolean }) {
  if (count <= 0) return null;
  return (
    <span
      className={`ml-auto shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-medium leading-none ${
        active
          ? "bg-red-500/20 text-red-200"
          : "bg-red-500/15 text-red-300"
      }`}
    >
      {count}
    </span>
  );
}

export default function WizardStepNav<TStage extends string>({
  steps,
  activeStage,
  stepHref,
  ariaLabel,
  hydrated = true,
}: {
  steps: WizardStep<TStage>[];
  activeStage: TStage;
  stepHref: (stage: TStage) => string;
  ariaLabel: string;
  hydrated?: boolean;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const stateLabel = (state: WizardStepState) =>
    t(STEP_STATE_LABEL_KEYS[state], STEP_STATE_FALLBACKS[state]);
  const issueLabel = `${t("common.wizard.stepIssueCount", "Issues")}:`;

  return (
    <>
      <nav
        aria-label={ariaLabel}
        aria-busy={!hydrated || undefined}
        className="hidden lg:block"
      >
        <ol className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-secondary-bg p-3">
          {steps.map((step) => {
            const active = hydrated && step.stage === activeStage;
            const state: WizardStepState = hydrated
              ? (step.state ?? "notStarted")
              : "notStarted";
            const locked = hydrated && step.locked === true;
            const disabled = !hydrated || locked;
            const issueCount = state === "error" ? (step.issueCount ?? 0) : 0;
            return (
              <li key={step.stage}>
                {disabled ? (
                  <div
                    aria-disabled="true"
                    className={`relative flex flex-col gap-1 rounded-xl px-3 py-2.5 text-gray-400 ${
                      locked ? "cursor-not-allowed" : ""
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                        <StepIndicator
                          state={state}
                          active={false}
                          locked={locked}
                        />
                      </span>
                      <span className="min-w-0 flex-1 break-words text-sm font-medium">
                        {step.label}
                      </span>
                      <span className="sr-only">
                        {locked
                          ? t(
                              "common.wizard.stepLocked",
                              "Locked until earlier steps are complete",
                            )
                          : t("common.wizard.stepLoading", "Loading step")}
                      </span>
                    </span>
                    {step.description && (
                      <span className="break-words text-xs leading-relaxed text-gray-500">
                        {step.description}
                      </span>
                    )}
                  </div>
                ) : (
                  <Link
                    href={stepHref(step.stage)}
                    scroll={false}
                    aria-current={active ? "step" : undefined}
                    className={`relative flex flex-col gap-1 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                      active
                        ? "bg-white/[0.08] text-white"
                        : "text-gray-400 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2.5 bottom-2.5 w-0.5 rounded-full bg-foreground"
                      />
                    )}
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                        <StepIndicator state={state} active={active} />
                      </span>
                      <span className="min-w-0 flex-1 break-words text-sm font-medium">
                        {step.label}
                      </span>
                      <IssueBadge count={issueCount} active={active} />
                    </span>
                    {step.description && (
                      <span
                        className={`break-words text-xs leading-relaxed ${
                          active ? "text-gray-300" : "text-gray-500"
                        }`}
                      >
                        {step.description}
                      </span>
                    )}
                    <span className="sr-only">
                      {stateLabel(state)}
                      {issueCount > 0
                        ? `. ${issueLabel} ${issueCount}`
                        : ""}
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <nav
        aria-label={ariaLabel}
        aria-busy={!hydrated || undefined}
        className="lg:hidden"
      >
        <div className="-mx-1 overflow-x-auto px-1 pb-1 custom-scrollbar">
          <ol className="flex min-w-max items-center gap-2">
            {steps.map((step) => {
              const active = hydrated && step.stage === activeStage;
              const state: WizardStepState = hydrated
                ? (step.state ?? "notStarted")
                : "notStarted";
              const locked = hydrated && step.locked === true;
              const disabled = !hydrated || locked;
              const issueCount = state === "error" ? (step.issueCount ?? 0) : 0;
              return (
                <li key={step.stage}>
                  {disabled ? (
                    <span
                      aria-disabled="true"
                      className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs font-medium text-gray-400 ${
                        locked ? "cursor-not-allowed" : ""
                      }`}
                    >
                      <StepIndicator
                        state={state}
                        active={false}
                        locked={locked}
                      />
                      <span>{step.label}</span>
                      <span className="sr-only">
                        {locked
                          ? t(
                              "common.wizard.stepLocked",
                              "Locked until earlier steps are complete",
                            )
                          : t("common.wizard.stepLoading", "Loading step")}
                      </span>
                    </span>
                  ) : (
                    <Link
                      href={stepHref(step.stage)}
                      scroll={false}
                      aria-current={active ? "step" : undefined}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                        active
                          ? "border-foreground bg-foreground text-primary-bg"
                          : "border-white/15 bg-white/[0.03] text-gray-300 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      <StepIndicator state={state} active={active} />
                      <span>{step.label}</span>
                      {issueCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                            active
                              ? "bg-red-500/20 text-red-200"
                              : "bg-red-500/15 text-red-300"
                          }`}
                        >
                          {issueCount}
                        </span>
                      )}
                      <span className="sr-only">
                        {stateLabel(state)}
                        {issueCount > 0
                          ? `. ${issueLabel} ${issueCount}`
                          : ""}
                      </span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
}

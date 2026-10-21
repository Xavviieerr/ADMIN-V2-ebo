"use client";

import React from "react";

/** Numbered guidance between a composer and the editors it feeds. */
const StepHint = ({
  step,
  title,
  hint,
}: {
  step: number;
  title: string;
  hint: string;
}) => (
  <div className="flex items-start gap-3">
    <span
      aria-hidden="true"
      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/15 text-xs font-semibold text-foreground"
    >
      {step}
    </span>
    <div>
      <p className="text-sm font-medium text-white">{title}</p>
      <p className="mt-0.5 text-xs text-gray-400">{hint}</p>
    </div>
  </div>
);

export default StepHint;

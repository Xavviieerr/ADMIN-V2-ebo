"use client";

import React from "react";
import Link from "next/link";
import type { WizardBannerContent } from "./types";

export default function WizardBanner({
  banner,
}: {
  banner: WizardBannerContent;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-center text-xs text-gray-300 sm:text-sm">
      <span>{banner.text}</span>
      <Link
        href={banner.href}
        className="font-medium text-white underline underline-offset-4 hover:text-foreground-50"
      >
        {banner.linkLabel}
      </Link>
    </div>
  );
}

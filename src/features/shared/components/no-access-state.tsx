"use client";

import React from "react";
import { ShieldAlert } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

export default function NoAccessState({
  title,
  description,
  className = "",
}: {
  title?: string;
  description?: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 rounded-xl border border-[#ffe6b0]/20 bg-white/[0.03] p-8 text-center ${className}`}
    >
      <ShieldAlert className="h-9 w-9 text-[#ffe6b0]" />
      <h2 className="text-lg font-semibold text-white">
        {title ??
          t(
            "common.noAccessTitle",
            "You don't have access to this section",
          )}
      </h2>
      <p className="max-w-md text-sm text-gray-400">
        {description ??
          t(
            "common.noAccessDescription",
            "Ask a super admin to grant you the required permission.",
          )}
      </p>
    </div>
  );
}

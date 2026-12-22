"use client";

import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

export default function DictionaryGuidelinesStrip() {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div className="mb-6 flex w-full flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-white/10 pb-4 text-sm text-gray-400">
      <span>
        {t(
          "common.dictionary.guidelinesPrompt",
          "Follow these guidelines to ensure consistency and quality across all content.",
        )}
      </span>
      <Link
        href="/guidelines"
        className="font-medium text-foreground-50 underline decoration-foreground-50/50 underline-offset-4 transition-colors hover:decoration-foreground-50"
      >
        {t(
          "common.dictionary.guidelinesPromptLink",
          "Click here to read the guidelines.",
        )}
      </Link>
    </div>
  );
}

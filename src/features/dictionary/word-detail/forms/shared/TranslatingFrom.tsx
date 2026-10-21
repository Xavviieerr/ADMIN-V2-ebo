"use client";

import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const TranslatingFrom = ({
  value,
  sourceLang,
  className,
}: {
  value?: string;
  /** Short language tag (e.g. "ENG") shown instead of "Translating from". */
  sourceLang?: string;
  className?: string;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  if (!value || !value.trim()) return null;
  return (
    <p className={`text-xs text-gray-txt-50 ${className ?? ""}`}>
      {sourceLang ? (
        <>
          <span className="font-medium">{sourceLang}:</span> “{value}”
        </>
      ) : (
        <>
          {t("common.dictionary.translatingFrom", "Translating from")}: “{value}”
        </>
      )}
    </p>
  );
};

export default TranslatingFrom;

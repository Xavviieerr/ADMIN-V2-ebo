"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";

const OverviewHeader = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <header className="flex min-w-0 flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-white md:text-3xl">
          {t("home.overview", "Overview")}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-gray-txt-50">
          {t(
            "home.subtitle",
            "Review submissions, grow the archive, support contributors.",
          )}
        </p>
      </div>

      <PermissionGate permission="add_word">
        <Link
          href="/guonopedia/dictionary/add"
          className="primary-btn inline-flex shrink-0 items-center justify-center gap-2 self-start text-sm font-medium md:self-auto"
        >
          <Plus size={16} />
          {t("common.dictionary.addWordAction", "Add Word")}
        </Link>
      </PermissionGate>
    </header>
  );
};

export default OverviewHeader;

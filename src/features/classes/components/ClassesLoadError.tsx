"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const ClassesLoadError = ({ message }: { message?: string }) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  return (
    <div
      role="alert"
      className="mt-8 flex w-full flex-col items-center gap-3 rounded-md bg-gray-txt-100 p-6 text-center"
    >
      <p className="font-medium">
        {t("classes.list.loadFailed", "Failed to load class applications")}
      </p>
      {message && <p className="break-words text-sm text-gray-300">{message}</p>}
      <button
        type="button"
        onClick={() => router.refresh()}
        className="secondary-btn"
      >
        {t("common.retry", "Retry")}
      </button>
    </div>
  );
};

export default ClassesLoadError;

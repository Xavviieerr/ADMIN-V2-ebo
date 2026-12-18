"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { KIND_LABEL_KEYS, STATUS_LABEL_KEYS } from "../model/constants";
import { humanizeValue } from "../model/format";

export function ExpressionKindBadge({ kind }: { kind: string }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const label = KIND_LABEL_KEYS[kind as keyof typeof KIND_LABEL_KEYS]
    ? t(KIND_LABEL_KEYS[kind as keyof typeof KIND_LABEL_KEYS], humanizeValue(kind))
    : humanizeValue(kind);

  return (
    <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-gray-200">
      {label}
    </span>
  );
}

export function ExpressionStatusBadge({ status }: { status: string }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const key = STATUS_LABEL_KEYS[status as keyof typeof STATUS_LABEL_KEYS];
  const label = key ? t(key, humanizeValue(status)) : humanizeValue(status);

  const tone =
    status === "approved"
      ? "bg-green-500/15 text-green-300"
      : status === "pending"
        ? "bg-orange-500/15 text-orange-300"
        : status === "rejected"
          ? "bg-red-500/15 text-red-300"
          : status === "archived"
            ? "bg-blue-500/15 text-blue-300"
            : "bg-gray-500/15 text-gray-300";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${tone}`}
    >
      {label}
    </span>
  );
}

export function ExpressionsLoadError({ message }: { message?: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const title = t("expressions.list.loadFailed", "Failed to load expressions");
  const detail = message && message !== title ? message : null;

  return (
    <div
      role="alert"
      className="w-full mt-8 p-6 rounded-md bg-gray-txt-100 flex flex-col items-center gap-3 text-center"
    >
      <p className="font-medium">{title}</p>
      {detail && <p className="text-sm text-gray-300 break-words">{detail}</p>}
      <p className="text-sm text-gray-400">
        {t("expressions.list.validationHint", "Try clearing the active filters above.")}
      </p>
      <button type="button" onClick={() => router.refresh()} className="secondary-btn">
        {t("common.retry", "Retry")}
      </button>
    </div>
  );
}

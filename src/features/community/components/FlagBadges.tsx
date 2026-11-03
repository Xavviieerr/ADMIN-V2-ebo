"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  priorityBadgeClass,
  priorityLabelFallback,
  priorityLabelKey,
  reasonBadgeClass,
  reasonLabelFallback,
  reasonLabelKey,
  statusBadgeClass,
  statusLabelFallback,
  statusLabelKey,
} from "../model/labels";

const badgeClass =
  "inline-flex max-w-full items-center truncate rounded-full border px-2.5 py-1 text-xs font-medium";

export function FlagReasonBadge({ reason }: { reason?: string | null }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  return (
    <span className={`${badgeClass} ${reasonBadgeClass(reason)}`}>
      {t(reasonLabelKey(reason), reasonLabelFallback(reason))}
    </span>
  );
}

export function FlagStatusBadge({ status }: { status?: string | null }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  return (
    <span className={`${badgeClass} ${statusBadgeClass(status)}`}>
      {t(statusLabelKey(status), statusLabelFallback(status))}
    </span>
  );
}

export function FlagPriorityBadge({ priority }: { priority?: string | null }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  return (
    <span className={`${badgeClass} ${priorityBadgeClass(priority)}`}>
      {t(priorityLabelKey(priority), priorityLabelFallback(priority))}
    </span>
  );
}

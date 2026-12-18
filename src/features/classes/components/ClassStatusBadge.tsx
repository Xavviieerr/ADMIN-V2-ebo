"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import {
  CLASS_STATUS_LABEL_KEYS,
  isClassApplicationStatus,
  type ClassApplicationStatus,
} from "../model/constants";

const STATUS_TONES: Record<ClassApplicationStatus, string> = {
  applied: "bg-gray-500/15 text-gray-300",
  contacted: "bg-blue-500/15 text-blue-300",
  placement_test_done: "bg-indigo-500/15 text-indigo-300",
  matched: "bg-cyan-500/15 text-cyan-300",
  trial_done: "bg-orange-500/15 text-orange-300",
  enrolled: "bg-green-500/15 text-green-300",
  declined: "bg-red-500/15 text-red-300",
  cancelled: "bg-gray-500/15 text-gray-400",
};

const ClassStatusBadge = ({ status }: { status: string }) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const known = isClassApplicationStatus(status);
  const label = known
    ? t(CLASS_STATUS_LABEL_KEYS[status], status.replace(/_/g, " "))
    : status.replace(/_/g, " ");
  const tone = known ? STATUS_TONES[status] : "bg-gray-500/15 text-gray-300";

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${tone}`}
    >
      {label}
    </span>
  );
};

export default ClassStatusBadge;

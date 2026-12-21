"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

/** Small progress-save line shown under the wizard footer actions. */
export default function DraftSaveStatus({
  hydrated,
  lastSavedAt,
}: {
  hydrated: boolean;
  lastSavedAt: number | null;
}) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!hydrated) return null;

  if (lastSavedAt) {
    let time = "";
    try {
      time = new Date(lastSavedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      time = "";
    }
    return (
      <span>
        {t("common.wizard.draftSavedAt", "Last saved {time}").replace(
          "{time}",
          time,
        )}
      </span>
    );
  }

  return (
    <span>
      {t(
        "common.wizard.autosaveHint",
        "Draft saves automatically on this device",
      )}
    </span>
  );
}

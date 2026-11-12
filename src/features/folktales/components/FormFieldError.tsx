"use client";

import React from "react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { FOLKTALE_VALIDATION_EN } from "../model/validation";

/**
 * Renders a validation key or an API message. Validation messages are stored
 * as `folktales.validation.*` keys; API messages fall through unchanged.
 */
export default function FormFieldError({ message }: { message?: string }) {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!message) return null;

  return (
    <p className="text-sm text-red-400" role="alert">
      {t(message, FOLKTALE_VALIDATION_EN[message] ?? message)}
    </p>
  );
}

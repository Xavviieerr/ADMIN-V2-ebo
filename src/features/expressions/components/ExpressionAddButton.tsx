"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_CREATE_PATH } from "../model/constants";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";

const ExpressionAddButton = () => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission } = usePermissions();

  if (!hasPermission(EXPRESSION_PERMISSIONS.create)) return null;

  return (
    <Link
      href={EXPRESSION_CREATE_PATH}
      className="primary-btn flex items-center gap-2"
    >
      <Plus className="h-4 w-4" />
      {t("expressions.add", "Add expression")}
    </Link>
  );
};

export default ExpressionAddButton;

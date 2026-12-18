"use client";

import React from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { Loader } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";

const ExpressionConfirmDialog = ({
  show,
  title,
  body,
  confirmLabel,
  confirmClassName = "primary-btn",
  loading,
  icon,
  onClose,
  onConfirm,
}: {
  show: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  confirmClassName?: string;
  loading: boolean;
  icon: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  if (!show) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-6">
        <h1 className="font-medium md:text-2xl text-xl text-center">{title}</h1>
        {icon}
        <p className="font-medium text-center max-md:text-sm">{body}</p>
        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`${confirmClassName} w-full flex justify-center disabled:opacity-60`}
          >
            {loading ? <Loader className="animate-spin" /> : confirmLabel}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ExpressionConfirmDialog;

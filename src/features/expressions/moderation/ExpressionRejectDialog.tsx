"use client";

import React, { useState } from "react";
import ModalLayout from "@/features/shared/modal-layout";
import { Loader, X } from "lucide-react";
import { toast } from "sonner";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { fetchExpressionDetail, rejectExpression } from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import type { ExpressionDetail } from "../model/types";

const ExpressionRejectDialog = ({
  show,
  setShow,
  data,
  onUpdated,
}: {
  show: boolean;
  setShow: (value: boolean) => void;
  data: ExpressionDetail;
  onUpdated: (next: ExpressionDetail) => void;
}) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { locale } = useLocale();
  const { t } = useTranslation(locale);

  const close = () => {
    if (loading) return;
    setShow(false);
    setReason("");
    setError(null);
  };

  const handleReject = async () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setError(t("expressions.actions.reasonRequired", "A reason is required."));
      return;
    }
    setError(null);
    setLoading(true);
    const token = tokenStorage.getAccessToken();
    try {
      const result = await rejectExpression(data.id, trimmed, token);
      const fallback: ExpressionDetail = {
        ...data,
        ...(result ?? {}),
        status: result?.status ?? "rejected",
        rejectionReason: result?.rejectionReason ?? trimmed,
      };
      try {
        const fresh = await fetchExpressionDetail(data.id, token);
        onUpdated(fresh?.id ? fresh : fallback);
      } catch {
        onUpdated(fallback);
      }
      toast.success(t("expressions.actions.rejectSuccess", "Expression rejected."));
      setShow(false);
      setReason("");
    } catch (rejectError) {
      toast.error(
        getExpressionsErrorMessage(
          rejectError,
          t(
            "expressions.actions.rejectFailed",
            "Couldn't reject expression. Please try again.",
          ),
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <ModalLayout size="2xl">
      <div className="flex flex-col items-center w-full gap-5">
        <h1 className="font-medium md:text-2xl text-xl text-center">
          {t("expressions.actions.rejectTitle", "Reject expression?")}
        </h1>
        <X size={52} className="text-gray-txt-50" />
        <p className="font-medium text-center max-md:text-sm">
          {t(
            "expressions.actions.rejectBody",
            "The contributor will see your reason and can revise the expression before resubmitting.",
          )}
        </p>

        <div className="w-full flex flex-col gap-2">
          <label htmlFor="expression-reject-reason" className="text-sm font-medium">
            {t("expressions.actions.reasonLabel", "Reason for rejection *")}
          </label>
          <textarea
            id="expression-reject-reason"
            rows={4}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (error) setError(null);
            }}
            placeholder={t(
              "expressions.actions.reasonPlaceholder",
              "Explain what needs to be corrected...",
            )}
            className="input resize-y"
            aria-invalid={Boolean(error)}
          />
          {error ? (
            <p role="alert" className="text-xs text-red-400">
              {error}
            </p>
          ) : (
            <p className="text-xs text-gray-400">
              {t(
                "expressions.actions.reasonHint",
                "Point to what is inaccurate or incomplete. This message is shown to the contributor.",
              )}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 w-full font-medium max-sm:flex-col">
          <button
            type="button"
            onClick={close}
            disabled={loading}
            className="secondary-btn w-full disabled:opacity-50"
          >
            {t("common.cancel", "Cancel")}
          </button>
          <button
            type="button"
            onClick={handleReject}
            disabled={loading}
            className="primary-btn bg-base-red text-white w-full flex justify-center disabled:opacity-60"
          >
            {loading ? (
              <Loader className="animate-spin" />
            ) : (
              t("common.reject", "Reject")
            )}
          </button>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ExpressionRejectDialog;

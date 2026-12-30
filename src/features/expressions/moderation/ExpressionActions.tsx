"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCheck,
  Archive,
  RotateCcw,
  Trash2,
  Pencil,
  Send,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { tokenStorage } from "@/features/auth/utils/tokenStorage";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import { usePermissions } from "@/hooks/usePermissions";
import { EXPRESSION_PERMISSIONS } from "@/types/permissions";
import {
  approveExpression,
  archiveExpression,
  deleteExpression,
  fetchExpressionDetail,
  submitExpression,
  unarchiveExpression,
  withdrawExpression,
} from "../api/expressions";
import { getExpressionsErrorMessage } from "../api/errors";
import {
  EXPRESSIONS_LIST_PATH,
  canSubmitExpression,
  canWithdrawExpression,
  expressionEditHref,
} from "../model/constants";
import type { ExpressionDetail } from "../model/types";
import { isExpressionOwner } from "../model/actors";
import ExpressionConfirmDialog from "./ExpressionConfirmDialog";
import ExpressionRejectDialog from "./ExpressionRejectDialog";

type ConfirmAction =
  | "submit"
  | "withdraw"
  | "approve"
  | "archive"
  | "unarchive"
  | "delete";

const ExpressionActions = ({
  data,
  onUpdated,
}: {
  data: ExpressionDetail;
  onUpdated: (next: ExpressionDetail) => void;
}) => {
  const router = useRouter();
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const { hasPermission, currentUser } = usePermissions();
  const origin = useOrigin();
  const canEdit = hasPermission(EXPRESSION_PERMISSIONS.edit);
  const canModerate = hasPermission(EXPRESSION_PERMISSIONS.moderate);
  const canDelete = hasPermission(EXPRESSION_PERMISSIONS.delete);
  const isOwner = isExpressionOwner(data, currentUser?.id);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [showReject, setShowReject] = useState(false);
  const [loading, setLoading] = useState(false);

  const isPending = data.status === "pending";
  const isArchived = data.status === "archived";

  const config: Record<
    ConfirmAction,
    { title: string; body: string; confirmLabel: string; success: string; failed: string; confirmClass: string }
  > = {
    submit: {
      title: t("expressions.actions.submitTitle", "Submit expression for review?"),
      body: t(
        "expressions.actions.submitBody",
        "This expression will leave your drafts and enter the moderation queue. Reviewers can approve, reject or ask for changes.",
      ),
      confirmLabel: t("expressions.actions.submit", "Submit for review"),
      success: t(
        "expressions.actions.submitSuccess",
        "Expression submitted for review.",
      ),
      failed: t(
        "expressions.actions.submitFailed",
        "Couldn't submit expression. Please try again.",
      ),
      confirmClass: "primary-btn",
    },
    withdraw: {
      title: t(
        "expressions.actions.withdrawTitle",
        "Withdraw expression from review?",
      ),
      body: t(
        "expressions.actions.withdrawBody",
        "This expression will return to drafts so you can keep editing. Reviewers will no longer see it in the queue.",
      ),
      confirmLabel: t("expressions.actions.withdraw", "Withdraw"),
      success: t(
        "expressions.actions.withdrawSuccess",
        "Expression withdrawn to drafts.",
      ),
      failed: t(
        "expressions.actions.withdrawFailed",
        "Couldn't withdraw expression. Please try again.",
      ),
      confirmClass: "secondary-btn",
    },
    approve: {
      title: t("expressions.actions.approveTitle", "Approve expression?"),
      body: t(
        "expressions.actions.approveBody",
        "This expression will be published and visible in Guonopedia.",
      ),
      confirmLabel: t("common.approve", "Approve"),
      success: t("expressions.actions.approveSuccess", "Expression approved."),
      failed: t(
        "expressions.actions.approveFailed",
        "Couldn't approve expression. Please try again.",
      ),
      confirmClass: "primary-btn bg-base-green text-white",
    },
    archive: {
      title: t("expressions.actions.archiveTitle", "Archive expression?"),
      body: t(
        "expressions.actions.archiveBody",
        "Archiving hides the expression from Guonopedia while keeping its history. You can restore it later.",
      ),
      confirmLabel: t("expressions.actions.archive", "Archive"),
      success: t("expressions.actions.archiveSuccess", "Expression archived."),
      failed: t(
        "expressions.actions.archiveFailed",
        "Couldn't archive expression. Please try again.",
      ),
      confirmClass: "primary-btn bg-base-red text-white",
    },
    unarchive: {
      title: t("expressions.actions.unarchiveTitle", "Restore expression?"),
      body: t(
        "expressions.actions.unarchiveBody",
        "The expression will be visible in Guonopedia again.",
      ),
      confirmLabel: t("expressions.actions.unarchive", "Restore"),
      success: t("expressions.actions.unarchiveSuccess", "Expression restored."),
      failed: t(
        "expressions.actions.unarchiveFailed",
        "Couldn't restore expression. Please try again.",
      ),
      confirmClass: "primary-btn bg-base-green text-white",
    },
    delete: {
      title: t("expressions.actions.deleteTitle", "Delete expression?"),
      body: t(
        "expressions.actions.deleteBody",
        "This permanently removes the expression and its translations, words, examples, and related links. This action cannot be undone.",
      ),
      confirmLabel: t("common.delete", "Delete"),
      success: t("expressions.actions.deleteSuccess", "Expression deleted."),
      failed: t(
        "expressions.actions.deleteFailed",
        "Couldn't delete expression. Please try again.",
      ),
      confirmClass: "primary-btn bg-base-red text-white",
    },
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setLoading(true);
    const token = tokenStorage.getAccessToken();
    try {
      if (confirmAction === "delete") {
        await deleteExpression(data.id, token);
        toast.success(config.delete.success);
        setConfirmAction(null);
        router.replace(origin ?? EXPRESSIONS_LIST_PATH);
        router.refresh();
        return;
      }

      let result: ExpressionDetail | null = null;
      if (confirmAction === "submit") {
        result = await submitExpression(data.id, token);
      } else if (confirmAction === "withdraw") {
        result = await withdrawExpression(data.id, token);
      } else if (confirmAction === "approve") {
        result = await approveExpression(data.id, token);
      } else if (confirmAction === "archive") {
        result = await archiveExpression(data.id, token);
      } else {
        result = await unarchiveExpression(data.id, token);
      }

      const fallbackStatus =
        confirmAction === "submit"
          ? "pending"
          : confirmAction === "withdraw"
            ? "draft"
            : confirmAction === "archive"
              ? "archived"
              : confirmAction === "approve"
                ? "approved"
                : result?.status ?? "approved";

      try {
        const fresh = await fetchExpressionDetail(data.id, token);
        if (fresh?.id) onUpdated(fresh);
      } catch {
        onUpdated({
          ...data,
          ...(result ?? {}),
          status: result?.status ?? fallbackStatus,
        });
      }

      toast.success(config[confirmAction].success);
      setConfirmAction(null);
    } catch (error) {
      toast.error(getExpressionsErrorMessage(error, config[confirmAction].failed));
    } finally {
      setLoading(false);
    }
  };

  if (!canEdit && !canModerate && !canDelete) return null;

  const actionConfig = confirmAction ? config[confirmAction] : null;
  const ActionIcon =
    confirmAction === "submit"
      ? Send
      : confirmAction === "withdraw"
        ? Undo2
        : confirmAction === "archive"
          ? Archive
          : confirmAction === "unarchive"
            ? RotateCcw
            : confirmAction === "delete"
              ? Trash2
              : CheckCheck;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        {canEdit && (
          <Link
            href={withOrigin(expressionEditHref(data.id), origin)}
            className="secondary-btn flex items-center gap-2"
          >
            <Pencil size={18} />
            {t("common.edit", "Edit")}
          </Link>
        )}
        {canEdit && isOwner && canSubmitExpression(data.status) && (
          <button
            type="button"
            onClick={() => setConfirmAction("submit")}
            className="primary-btn flex items-center gap-2"
          >
            <Send size={18} />
            {t("expressions.actions.submit", "Submit for review")}
          </button>
        )}
        {canEdit && isOwner && canWithdrawExpression(data.status) && (
          <button
            type="button"
            onClick={() => setConfirmAction("withdraw")}
            className="secondary-btn flex items-center gap-2"
          >
            <Undo2 size={18} />
            {t("expressions.actions.withdraw", "Withdraw")}
          </button>
        )}
        {canModerate && isPending && (
          <button
            type="button"
            onClick={() => setConfirmAction("approve")}
            className="primary-btn bg-base-green text-white flex items-center gap-2"
          >
            <CheckCheck size={18} />
            {t("common.approve", "Approve")}
          </button>
        )}
        {canModerate && isPending && (
          <button
            type="button"
            onClick={() => setShowReject(true)}
            className="primary-btn bg-base-red text-white flex items-center gap-2"
          >
            {t("common.reject", "Reject")}
          </button>
        )}
        {canModerate && (!isArchived ? (
          <button
            type="button"
            onClick={() => setConfirmAction("archive")}
            className="secondary-btn flex items-center gap-2"
          >
            <Archive size={18} />
            {t("expressions.actions.archive", "Archive")}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmAction("unarchive")}
            className="secondary-btn flex items-center gap-2"
          >
            <RotateCcw size={18} />
            {t("expressions.actions.unarchive", "Restore")}
          </button>
        ))}
        {canDelete && (
          <button
            type="button"
            onClick={() => setConfirmAction("delete")}
            className="primary-btn bg-white text-base-red flex items-center gap-2"
          >
            <Trash2 size={18} />
            {t("common.delete", "Delete")}
          </button>
        )}
      </div>

      {actionConfig && confirmAction && (
        <ExpressionConfirmDialog
          show
          title={actionConfig.title}
          body={actionConfig.body}
          confirmLabel={actionConfig.confirmLabel}
          confirmClassName={actionConfig.confirmClass}
          loading={loading}
          onClose={() => !loading && setConfirmAction(null)}
          onConfirm={handleConfirm}
          icon={<ActionIcon size={56} className="text-gray-txt-50" />}
        />
      )}

      <ExpressionRejectDialog
        show={showReject}
        setShow={setShowReject}
        data={data}
        onUpdated={onUpdated}
      />
    </>
  );
};

export default ExpressionActions;

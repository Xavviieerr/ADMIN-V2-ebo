"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  CheckCheck,
  PenBox,
  Send,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { FolktaleDetail } from "../model/types";
import {
  FOLKTALE_PERMISSIONS,
  canSubmitFolktale,
  folktaleEditHref,
  normalizeFolktaleStatus,
} from "../model/constants";
import FolktaleApproveDialog from "../moderation/FolktaleApproveDialog";
import FolktaleRejectDialog from "../moderation/FolktaleRejectDialog";
import FolktaleDeleteDialog from "../moderation/FolktaleDeleteDialog";
import FolktaleConfirmDialog, {
  type FolktaleWorkflowAction,
} from "../moderation/FolktaleConfirmDialog";

const FolktaleActions = ({
  data,
  onRefresh,
}: {
  data: FolktaleDetail;
  onRefresh: () => Promise<void>;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [workflowAction, setWorkflowAction] =
    useState<FolktaleWorkflowAction | null>(null);

  const status = normalizeFolktaleStatus(data.status);

  return (
    <>
      <div className="md:flex grid grid-cols-2 max-sm:grid-cols-1 justify-end items-center gap-3">
        <PermissionGate permission={FOLKTALE_PERMISSIONS.edit}>
          <Link
            href={withOrigin(folktaleEditHref(data.id), origin)}
            className="secondary-btn flex items-center justify-center gap-3"
          >
            <PenBox strokeWidth={1.4} size={16} />
            {t("common.edit", "Edit")}
          </Link>
        </PermissionGate>

        {canSubmitFolktale(data.status) && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.edit}>
            <button
              type="button"
              onClick={() => setWorkflowAction("submit")}
              className="primary-btn flex items-center justify-center gap-2"
            >
              <Send strokeWidth={1.6} size={16} />
              {t("folktales.actions.submit", "Submit for review")}
            </button>
          </PermissionGate>
        )}

        {status === "pending" && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.edit}>
            <button
              type="button"
              onClick={() => setWorkflowAction("withdraw")}
              className="secondary-btn flex items-center justify-center gap-2"
            >
              <Undo2 strokeWidth={1.6} size={16} />
              {t("folktales.actions.withdraw", "Withdraw")}
            </button>
          </PermissionGate>
        )}

        {status === "pending" && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.moderate}>
            <button
              type="button"
              onClick={() => setShowApprove(true)}
              className="primary-btn bg-base-green text-white flex items-center justify-center gap-2"
            >
              <CheckCheck strokeWidth={1.4} size={18} />
              {t("folktales.actions.approve", "Approve")}
            </button>
          </PermissionGate>
        )}

        {status === "pending" && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.moderate}>
            <button
              type="button"
              onClick={() => setShowReject(true)}
              className="primary-btn bg-base-red text-white flex items-center justify-center gap-2"
            >
              <X strokeWidth={1.4} size={18} />
              {t("folktales.actions.reject", "Reject")}
            </button>
          </PermissionGate>
        )}

        {status === "approved" && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.moderate}>
            <button
              type="button"
              onClick={() => setWorkflowAction("archive")}
              className="secondary-btn flex items-center justify-center gap-2"
            >
              <Archive strokeWidth={1.6} size={16} />
              {t("folktales.actions.archive", "Archive")}
            </button>
          </PermissionGate>
        )}

        {status === "archived" && (
          <PermissionGate permission={FOLKTALE_PERMISSIONS.moderate}>
            <button
              type="button"
              onClick={() => setWorkflowAction("unarchive")}
              className="secondary-btn flex items-center justify-center gap-2"
            >
              <ArchiveRestore strokeWidth={1.6} size={16} />
              {t("folktales.actions.unarchive", "Restore")}
            </button>
          </PermissionGate>
        )}

        <PermissionGate permission={FOLKTALE_PERMISSIONS.delete}>
          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="primary-btn items-center bg-white text-base-red flex justify-center gap-2"
          >
            <Trash2 strokeWidth={1.7} size={18} />
            {t("common.delete", "Delete")}
          </button>
        </PermissionGate>
      </div>

      <FolktaleApproveDialog
        show={showApprove}
        setShow={setShowApprove}
        folktaleId={data.id}
        onDone={onRefresh}
      />

      <FolktaleRejectDialog
        show={showReject}
        setShow={setShowReject}
        folktaleId={data.id}
        onDone={onRefresh}
      />

      <FolktaleDeleteDialog
        show={showDelete}
        setShow={setShowDelete}
        folktaleId={data.id}
      />

      {workflowAction && (
        <FolktaleConfirmDialog
          show={Boolean(workflowAction)}
          setShow={(value) => {
            if (!value) setWorkflowAction(null);
          }}
          folktaleId={data.id}
          action={workflowAction}
          onDone={async () => {
            await onRefresh();
            setWorkflowAction(null);
          }}
        />
      )}
    </>
  );
};

export default FolktaleActions;

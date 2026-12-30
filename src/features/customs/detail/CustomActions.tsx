"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCheck, PenBox, Trash2, X } from "lucide-react";
import { PermissionGate } from "@/features/shared";
import { useOrigin, withOrigin } from "@/features/shared/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useTranslation } from "@/hooks/useTranslation";
import type { CustomDetail, CustomModerationResult } from "../model/types";
import { CUSTOM_PERMISSIONS, customEditHref } from "../model/constants";
import CustomApproveDialog from "../moderation/CustomApproveDialog";
import CustomRejectDialog from "../moderation/CustomRejectDialog";
import CustomDeleteDialog from "../moderation/CustomDeleteDialog";

const CustomActions = ({
  data,
  onUpdated,
}: {
  data: CustomDetail;
  onUpdated: (result: CustomModerationResult) => void;
}) => {
  const { locale } = useLocale();
  const { t } = useTranslation(locale);
  const origin = useOrigin();
  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  // Moderation is only available while a custom is pending. Approved and
  // rejected records are terminal from this screen; show neither action.
  const isPending = data.status === "pending";

  return (
    <>
      <div className="md:flex grid grid-cols-2 max-sm:grid-cols-1 justify-end items-center gap-4">
        <PermissionGate permission={CUSTOM_PERMISSIONS.edit}>
          <Link
            href={withOrigin(customEditHref(data.id), origin)}
            className="secondary-btn flex items-center gap-3"
          >
            <PenBox strokeWidth={1.4} size={16} />
            {t("customs.actions.edit", "Edit")}
          </Link>
        </PermissionGate>

        {isPending && (
          <PermissionGate permission={CUSTOM_PERMISSIONS.moderate}>
            <button
              onClick={() => setShowApprove(true)}
              className="primary-btn bg-base-green text-white flex items-center gap-2"
            >
              <CheckCheck strokeWidth={1.4} size={18} />
              {t("customs.actions.approve", "Approve")}
            </button>
          </PermissionGate>
        )}

        {isPending && (
          <PermissionGate permission={CUSTOM_PERMISSIONS.moderate}>
            <button
              onClick={() => setShowReject(true)}
              className="primary-btn bg-base-red text-white flex items-center gap-2"
            >
              <X strokeWidth={1.4} size={18} />
              {t("customs.actions.reject", "Reject")}
            </button>
          </PermissionGate>
        )}

        <PermissionGate permission={CUSTOM_PERMISSIONS.delete}>
          <button
            onClick={() => setShowDelete(true)}
            className="primary-btn items-center bg-white text-base-red flex gap-2"
          >
            <Trash2 strokeWidth={1.7} size={18} />
            {t("common.delete", "Delete")}
          </button>
        </PermissionGate>
      </div>

      <CustomApproveDialog
        show={showApprove}
        setShow={setShowApprove}
        customId={data.id}
        onApproved={onUpdated}
      />

      <CustomRejectDialog
        show={showReject}
        setShow={setShowReject}
        customId={data.id}
        onRejected={onUpdated}
      />

      <CustomDeleteDialog
        show={showDelete}
        setShow={setShowDelete}
        customId={data.id}
      />
    </>
  );
};

export default CustomActions;
